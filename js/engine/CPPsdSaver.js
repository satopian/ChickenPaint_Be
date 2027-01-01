/*
    litaChix
    https://github.com/satopian/ChickenPaint_Be
    by satopian
    GNU GENERAL PUBLIC LICENSE
    Version 3, 29 June 2007
    <http://www.gnu.org/licenses/>
*/
import FileSaver from "file-saver";
import { save as psdSave } from "./CPPsdFile.js";
import { _ } from "../languages/lang.js";

/**
 * PSDファイルをダウンロード。投稿や自動保存とは独立した処理。
 *
 * @param {import('./CPArtwork.js').default} artwork
 * @param {number} [rotation] - キャンバスの回転 (時計回りに90度単位、0..3)
 */
export function downloadPsd(artwork, rotation = 0) {
  try {
    const bytes = psdSave(artwork, rotation);
    const filename =
      "oekaki_" +
      new Date()
        .toISOString()
        .split(".")[0]
        .replace(/[^0-9]/g, "_");

    FileSaver.saveAs(
      new Blob([/** @type {any} */ (bytes)], {
        type: "image/vnd.adobe.photoshop",
      }),
      filename + ".psd",
    );
  } catch (error) {
    console.error(error);
    alert(
      _(
        "Sorry, your drawing could not be saved, Please see the error message.",
      ),
    );
  }
}
