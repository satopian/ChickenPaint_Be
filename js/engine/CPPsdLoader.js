/*
    litaChix
    https://github.com/satopian/ChickenPaint_Be
    by satopian
    GNU GENERAL PUBLIC LICENSE
    Version 3, 29 June 2007
    <http://www.gnu.org/licenses/>
*/
import { readPsd } from "ag-psd";
import CPArtwork from "./CPArtwork.js";
import CPImageLayer from "./CPImageLayer.js";
import CPLayerGroup from "./CPLayerGroup.js";
import CPColorBmp from "./CPColorBmp.js";
import CPGreyBmp from "./CPGreyBmp.js";
import CPBlend from "./CPBlend.js";
import { PSD_BLEND_MODES } from "./CPPsdFile.js";

/** litaChixにない合成モードは、近いもので置き換える (ここにもなければ通常) */
const SIMILAR_BLEND_MODES = {
  "linear burn": "multiply",
  "darker color": "darken",
  "lighter color": "lighten",
  "hard mix": "hard light",
};

/**
 * @param {ArrayBuffer} source
 * @returns {boolean} PSDのマジック "8BPS" で始まるか
 */
export function isPsd(source) {
  const magic = new Uint8Array(source, 0, Math.min(4, source.byteLength));

  return String.fromCharCode(...magic) === "8BPS";
}

/**
 * @param {string} [name] - PSDの合成モード名
 * @returns {number} CPBlend.LM_*
 */
function toBlendMode(name = "normal") {
  if (name === "multiply") {
    return CPBlend.LM_MULTIPLY2;
  }

  const index = PSD_BLEND_MODES.indexOf(SIMILAR_BLEND_MODES[name] ?? name);

  return index < 0 ? CPBlend.LM_NORMAL : index;
}

/**
 * 16bit・32bitの画素を8bitにそろえる
 *
 * @param {any} data
 * @returns {Uint8ClampedArray|Uint8Array}
 */
function to8Bit(data) {
  if (data instanceof Uint16Array) {
    return Uint8ClampedArray.from(data, (v) => v >> 8);
  }
  if (data instanceof Float32Array) {
    return Uint8ClampedArray.from(data, (v) => v * 255);
  }

  return data;
}

/**
 * PSDのレイヤー画像を、位置を合わせてキャンバス全体の大きさにする
 *
 * @param {any} imageData - ag-psdの画像。空のレイヤーではundefined
 * @param {number} left
 * @param {number} top
 * @param {number} width - キャンバスの幅
 * @param {number} height - キャンバスの高さ
 * @returns {CPColorBmp}
 */
function toColorBmp(imageData, left, top, width, height) {
  const bmp = new CPColorBmp(width, height),
    target = /** @type {ImageData} */ (bmp.getImageData()).data;

  // 透明な白で塗りつぶす
  new Uint32Array(target.buffer).fill(0xffffffff);
  for (let i = 3; i < target.length; i += 4) {
    target[i] = 0;
  }

  if (imageData) {
    const source = to8Bit(imageData.data),
      startX = Math.max(0, -left),
      endX = Math.min(imageData.width, width - left),
      startY = Math.max(0, -top),
      endY = Math.min(imageData.height, height - top);

    if (startX < endX) {
      for (let y = startY; y < endY; y++) {
        const from = (y * imageData.width + startX) * 4,
          to = ((y + top) * width + startX + left) * 4;

        target.set(source.subarray(from, from + (endX - startX) * 4), to);
      }
    }
  }

  return bmp;
}

/**
 * @param {any} mask - ag-psdのマスク
 * @param {number} width
 * @param {number} height
 * @returns {CPGreyBmp}
 */
function toGreyBmp(mask, width, height) {
  const bmp = new CPGreyBmp(width, height, 8),
    imageData = mask.imageData;

  // マスクの範囲外は既定の色
  bmp.data.fill(mask.defaultColor ?? 0);

  if (imageData) {
    const source = to8Bit(imageData.data),
      left = mask.left ?? 0,
      top = mask.top ?? 0;

    for (let y = 0; y < imageData.height; y++) {
      for (let x = 0; x < imageData.width; x++) {
        const dx = x + left,
          dy = y + top;

        if (dx >= 0 && dy >= 0 && dx < width && dy < height) {
          bmp.data[dy * width + dx] = source[(y * imageData.width + x) * 4];
        }
      }
    }
  }

  return bmp;
}

/**
 * @param {CPArtwork} artwork
 * @param {CPLayerGroup} parent
 * @param {any[]} psdLayers - 一番下のレイヤーが先頭
 */
function addLayers(artwork, parent, psdLayers) {
  const { width, height } = artwork;

  for (const source of psdLayers) {
    // 色調補正レイヤーは再現できないので飛ばす
    if (source.adjustment) {
      continue;
    }

    /** @type {any} */
    let layer;

    if (source.children) {
      layer = new CPLayerGroup(
        source.name ?? "Group",
        toBlendMode(source.blendMode ?? "pass through"),
      );
      layer.expanded = source.opened !== false;
    } else {
      layer = new CPImageLayer(0, 0, source.name ?? "Layer");
      layer.image = toColorBmp(
        source.imageData,
        source.left ?? 0,
        source.top ?? 0,
        width,
        height,
      );
      layer.blendMode = toBlendMode(source.blendMode);
      layer.clip = !!source.clipping;
    }

    layer.alpha = Math.round((source.opacity ?? 1) * 100);
    layer.visible = !source.hidden;
    layer.lockAlpha = !!source.transparencyProtected;

    if (source.mask?.imageData || source.mask?.defaultColor !== undefined) {
      layer.setMask(toGreyBmp(source.mask, width, height));
      layer.setMaskVisible(!source.mask.disabled);
    }

    artwork.addLayerObject(parent, layer);

    if (source.children) {
      addLayers(artwork, layer, source.children);
    }
  }
}

/**
 * @param {any[]} [psdLayers]
 * @returns {boolean}
 */
function hasPixels(psdLayers = []) {
  return psdLayers.some(
    (layer) => !!layer.imageData || hasPixels(layer.children),
  );
}

/**
 * PSDを読み込む。レイヤーを読めないときは、統合画像を1枚のレイヤーにする
 *
 * @param {ArrayBuffer} source
 * @returns {CPArtwork}
 */
export function load(source) {
  const options = { useImageData: true, skipThumbnail: true };

  try {
    const psd = readPsd(source, { ...options, skipCompositeImageData: true });
    const artwork = new CPArtwork(psd.width, psd.height);

    addLayers(artwork, artwork.getLayersRoot(), psd.children ?? []);

    // 画素を持つレイヤーがないPSDは、統合画像を読む
    if (hasPixels(psd.children)) {
      artwork.selectTopmostVisibleLayer();
      return artwork;
    }
  } catch (error) {
    console.error(error);
  }

  const psd = readPsd(source, { ...options, skipLayerImageData: true });
  const artwork = new CPArtwork(psd.width, psd.height);
  const layer = new CPImageLayer(0, 0, "Layer 1");

  layer.image = toColorBmp(psd.imageData, 0, 0, psd.width, psd.height);
  artwork.addLayerObject(artwork.getLayersRoot(), layer);
  artwork.selectTopmostVisibleLayer();

  return artwork;
}
