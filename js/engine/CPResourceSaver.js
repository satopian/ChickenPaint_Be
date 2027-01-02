/*
    litaChix
    https://github.com/satopian/ChickenPaint_Be
    by satopian
    Customized from ChickenPaint by Nicholas Sherlock.
    GNU GENERAL PUBLIC LICENSE
    Version 3, 29 June 2007
    <http://www.gnu.org/licenses/>
*/

import { save as chiSave } from "./CPChibiFile.js";
import AdobeColorTable from "../util/AdobeColorTable.js";
import EventEmitter from "wolfy87-eventemitter";
import FileSaver from "file-saver";
import { CPPutChiAutosaveToDB } from "./CPChiAutosaveDB.js";
import { CPClearChiAutosaveFromDB } from "./CPChiAutosaveDB.js";
import { save as psdSave } from "./CPPsdFile.js";
import { _ } from "../languages/lang.js";

/**
 * We generally can't do much with binary strings because various methods will try to UTF-8 mangle them.
 * This function converts such a string to a Uint8Array instead.
 */
export function binaryStringToByteArray(s) {
  var result = new Uint8Array(s.length);

  for (var i = 0; i < s.length; i++) {
    result[i] = s.charCodeAt(i);
  }

  return result;
}
/**
 * Saves ChickenPaint resources to a remote server or to the disk and emits progress events.
 *
 * Options:
 *     url - URL to send to. If omitted, will save to the disk instead.
 *     artwork - Artwork to send
 *     rotation - Integer [0..3] of the number of 90 degree rotation steps that should be applied to canvas upon opening.
 *     swatches - Array of ARGB integer colors to save as the image swatches (optional)
 */
export default class CPResourceSaver extends EventEmitter {
  /**
   * @param {Object} options
   * @param {string} [options.url] - URL to send to. If omitted, will save to the disk instead.
   * @param {import('./CPArtwork').default} options.artwork - Artwork to send
   * @param {number} [options.rotation] - Integer [0..3] of the number of 90 degree rotation steps that should be applied to canvas upon opening.
   * @param {Array<number>} [options.swatches] - Array of ARGB integer colors to save as the image swatches (optional)
   * @param {number} [options.post_max_size] - Maximum size for POST requests in MB
   */
  constructor(options) {
    super();
    var that = this,
      cancelled = false;

    options.rotation = options.rotation || 0;

    function reportProgress(progress) {
      if (progress === null) {
        that.emitEvent("savingProgress", [1.0, _("Saving drawing...")]);
      } else {
        that.emitEvent("savingProgress", [
          progress,
          _("Saving drawing...") + " (" + Math.round(progress * 100) + "%)",
        ]);
      }
    }

    function reportFatal(serverMessage) {
      that.emitEvent("savingFailure", [serverMessage]);
    }
    /**
     *
     * @param {FormData} formData
     * @returns {Promise<void>}
     */
    async function postDrawing(formData) {
      if (!options.url) {
        return;
      }
      // FormDataサイズを取得してチェック
      try {
        const size = await getFormDataSize(formData);
        const total_size = `${(size / 1024 / 1024).toFixed(3)}MB`;
        const limit_size = `${options.post_max_size}MB`;
        console.log("Total size of FormData:", total_size);
        console.log("post_max_size:", limit_size);

        if (
          options &&
          //0,-1は無制限
          Number(options.post_max_size) > 0 &&
          size &&
          !isNaN(size) &&
          Number(size) > Number(options.post_max_size) * 1024 * 1024
        ) {
          reportFatal(
            `${_("The file size exceeds the server limit.")}\n${_(
              "Limit size",
            )}:${limit_size}\n${_("Current size")}:${total_size}`,
          );
          return; // サイズ超過の場合は中断
        } else {
          console.log(
            _("The total size of FormData is within the acceptable range."),
          );
        }
      } catch (error) {
        console.error("Error details:", error);
        reportFatal("An error occurred in the getFormDataSize function.");
        return;
      }
      /** @type {RequestInit} */
      const requestOptions = {
        method: "POST",
        mode: "same-origin",
        headers: {
          "X-Requested-With": "chickenpaint",
        },
        body: formData,
      };
      reportProgress(0.8);
      // リクエストを送信
      fetch(options.url, requestOptions)
        .then((response) => {
          if (!response.ok) {
            let httpErrorMessag = "";
            switch (response.status) {
              case 400:
                httpErrorMessag = "Bad Request";
                break;
              case 401:
                httpErrorMessag = "Unauthorized";
                break;
              case 403:
                httpErrorMessag = "Forbidden";
                break;
              case 404:
                httpErrorMessag = "Not Found";
                break;
              case 500:
                httpErrorMessag = "Internal Server Error";
                break;
              case 502:
                httpErrorMessag = "Bad Gateway";
                break;
              case 503:
                httpErrorMessag = "Service Unavailable";
                break;
              default:
                httpErrorMessag = "Unknown Error";
                break;
            }

            throw new Error(
              `${_("Network response was not OK")} ( ${_(
                "HTTP status code",
              )} ${response.status} : ${httpErrorMessag} )`,
            );
          }

          return response.text();
        })
        .then((responseText) => {
          if (/^CHIBIOK/.test(responseText)) {
            reportProgress(1.0);
            that.emitEvent("savingComplete");
            CPClearChiAutosaveFromDB();
          } else {
            reportFatal(responseText);
          }
        })
        .catch((error) => {
          reportFatal(error.message);
        });
    }

    /**
     * Calculates the total size of a FormData object in bytes.
     * This function iterates over each entry in the FormData object,
     * converting string values to Blobs to measure their size consistently.
     * Blob entries are used directly. All entries are then combined into a single Blob,
     * whose size is returned as the total FormData size.
     *
     * Note: This function is asynchronous to ensure compatibility across
     * all environments where Blob size calculation might be non-blocking.
     *
     * @param {FormData} formData - The FormData object containing data to be measured.
     * @returns {Promise<number>} The total size of the FormData data in bytes.
     */
    async function getFormDataSize(formData) {
      if (!Number(options.post_max_size)) {
        return 0; // サイズ制限がない場合は0を返す
      }

      const entries = Array.from(formData.entries());
      const blobs = entries.map(([key, value]) => {
        if (typeof value === "string") {
          return new Blob([`${key}=${value}`]);
        } else {
          return value;
        }
      });
      const totalBlob = new Blob(blobs);
      return totalBlob.size;
    }

    /**
     * 投稿用の圧縮PSDを作る
     */
    async function serializePsd() {
      // 重い処理の前に、画面を描き直す時間を作る
      await new Promise((resolve) => setTimeout(resolve, 50));

      const bytes = psdSave(options.artwork, options.rotation, true);
      const blob = new Blob([/** @type {any} */ (bytes)], {
        type: "image/vnd.adobe.photoshop",
      });

      return { bytes: blob };
    }

    /**
     * Begin saving the data provided in the constructor. Returns immediately, and fires these events to report the
     * saving progress:
     *
     * savingProgress(progress) - Progress is [0.0 ... 1.0] and reports how much has uploaded so far, or null if the
     *                            total progress could not be determined.
     * savingFailure(error)     - When saving fails, along with a string error message to display to the user.
     * savingComplete()         - When saving completes succesfully
     * @param {object} [save_options]
     * @param {boolean} [save_options.saveUrl]
     * @param {boolean} [save_options.savedb]
     * @param {boolean} [save_options.savedbFromMenu]
     * @param {boolean} [save_options.postAsPsd] - PSD形式でレイヤー情報を投稿する
     * @returns {void}
     */
    this.save = function (save_options = {}) {
      const saveUrl = save_options.saveUrl ?? false;
      const savedb = save_options.savedb ?? false;
      const savedbFromMenu = save_options.savedbFromMenu ?? false;
      const postAsPsd = save_options.postAsPsd ?? false;

      let flat = null;
      let flatBlob = null;
      let swatchesBlob;
      if (!savedb) {
        flat = binaryStringToByteArray(
          options.artwork.getFlatPNG(options.rotation),
        );
        flatBlob = new Blob([flat], { type: "image/png" });
        reportProgress(0.3); // 開始
      }
      flat = null; // Don't need this any more

      // 投稿でPSDを指定した時はPSD、それ以外はchi
      /** @type {Promise<any>} */
      const serializeLayers = postAsPsd
        ? serializePsd()
        : chiSave(options.artwork, { savedb: savedb });

      serializeLayers
        .then(function (layerResult) {
          if (cancelled) {
            alert(_("Saving cancelled.")); // 取消されたことをユーザーに通知
            return;
          }
          if (!savedb) {
            reportProgress(0.6); // シリアライズ完了
          }

          if (options.swatches) {
            var aco = new AdobeColorTable();

            swatchesBlob = new Blob(
              [/** @type {any} */ (aco.write(options.swatches))],
              {
                type: "application/octet-stream",
              },
            );
          } else {
            swatchesBlob = null;
          }

          if (options.url) {
            let marker = "This marker ensures the upload wasn't truncated",
              formData = new FormData();

            formData.append("beginMarker", marker);

            formData.append("painter", "ChickenPaint v2.0");

            formData.append("picture", flatBlob);
            flatBlob = null;

            if (layerResult && postAsPsd) {
              // PSDで投稿
              formData.append("psd", layerResult.bytes);
              layerResult = /** @type {any} */ (null);

              // PSDは回転済みなので、開く時の回転は不要
              formData.append("rotation", "0");
            } else if (layerResult) {
              // chiで投稿
              formData.append("chibifileFormat", layerResult.version);
              formData.append("chibifile", layerResult.bytes);
              layerResult = /** @type {any} */ (null);

              // Layers will need to be rotated upon opening
              formData.append("rotation", "" + options.rotation);
            } else {
              /*
               * Because the image is a flat PNG, we rotate it before we saved it and it doesn't need further
               * rotation upon opening.
               */
              formData.append("rotation", "0");
            }

            if (swatchesBlob) {
              formData.append("swatches", swatchesBlob);
              swatchesBlob = null;
            }

            formData.append("endMarker", marker);

            postDrawing(formData);
          } else {
            const saveFilename =
              "oekaki_" +
              new Date()
                .toISOString()
                .split(".")[0]
                .replace(/[^0-9]/g, "_");
            if (!saveUrl && !savedb) {
              CPClearChiAutosaveFromDB();
            }

            if (savedb) {
              // layerResult.bytes（画像）と swatchesBlob（パレット）をセットで保存
              CPPutChiAutosaveToDB(layerResult.bytes, swatchesBlob);
              if (savedbFromMenu) {
                that.emitEvent("savingComplete");
              }
            } else {
              FileSaver.saveAs(flatBlob, saveFilename + ".png");
            }
          }
        })
        .catch(function (e) {
          that.emitEvent("savingFailure");
        });
    };
  }
}
