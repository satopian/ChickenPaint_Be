/*
    litaChix
    https://github.com/satopian/ChickenPaint_Be
    by satopian
    GNU GENERAL PUBLIC LICENSE
    Version 3, 29 June 2007
    <http://www.gnu.org/licenses/>
*/
import { writePsdUint8Array } from "ag-psd";
import CPLayerGroup from "./CPLayerGroup.js";
import CPBlend from "./CPBlend.js";

/** CPBlend.LM_* の値の順に並べた、ag-psdの合成モード名 */
export const PSD_BLEND_MODES = [
  "normal", // LM_NORMAL
  "multiply", // LM_MULTIPLY (旧乗算)
  "linear dodge", // LM_ADD
  "screen",
  "lighten",
  "darken",
  "subtract",
  "color dodge",
  "color burn",
  "overlay",
  "hard light",
  "soft light",
  "vivid light",
  "linear light",
  "pin light",
  "pass through", // LM_PASSTHROUGH
  "multiply", // LM_MULTIPLY2
];

/**
 * RGBAの画像を時計回りに90度単位で回転したコピーを返す
 *
 * @param {{width:number, height:number, data:Uint8ClampedArray}} source
 * @param {number} rotation - 0..3
 */
function rotatedCopy(source, rotation) {
  const { width: w, height: h, data } = source;

  if (rotation === 0) {
    return { width: w, height: h, data: new Uint8ClampedArray(data) };
  }

  const dstW = rotation === 2 ? w : h,
    dstH = rotation === 2 ? h : w,
    src32 = new Uint32Array(data.buffer, data.byteOffset, w * h),
    dst32 = new Uint32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let dx, dy;
      if (rotation === 1) {
        dx = h - 1 - y;
        dy = x;
      } else if (rotation === 2) {
        dx = w - 1 - x;
        dy = h - 1 - y;
      } else {
        dx = y;
        dy = w - 1 - x;
      }
      dst32[dy * dstW + dx] = src32[y * w + x];
    }
  }

  return {
    width: dstW,
    height: dstH,
    data: new Uint8ClampedArray(dst32.buffer),
  };
}

/**
 * グレースケールのマスクをRGBAに変換する
 *
 * @param {import('./CPGreyBmp.js').default} mask
 */
function maskToImageData(mask) {
  const data = new Uint8ClampedArray(mask.width * mask.height * 4);

  for (let i = 0, j = 0; i < mask.data.length; i++, j += 4) {
    data[j] = data[j + 1] = data[j + 2] = mask.data[i];
    data[j + 3] = 255;
  }

  return { width: mask.width, height: mask.height, data };
}

/**
 * @param {any} layer - CPImageLayer または CPLayerGroup
 * @param {number} rotation
 * @returns {any} ag-psdのレイヤー
 */
function convertLayer(layer, rotation) {
  /** @type {any} */
  const result = {
    name: layer.name,
    blendMode: PSD_BLEND_MODES[layer.blendMode] ?? "normal",
    opacity: layer.alpha / 100,
    hidden: !layer.visible,
    transparencyProtected: !!layer.lockAlpha,
  };

  if (layer.mask) {
    const imageData = rotatedCopy(maskToImageData(layer.mask), rotation);

    result.mask = {
      top: 0,
      left: 0,
      bottom: imageData.height,
      right: imageData.width,
      imageData,
      defaultColor: 255,
      disabled: !layer.maskVisible,
    };
  }

  if (layer instanceof CPLayerGroup) {
    result.opened = !!layer.expanded;
    // PSDもChickenPaintも、配列の先頭が一番下のレイヤー
    result.children = layer.layers.map((child) =>
      convertLayer(child, rotation),
    );
  } else {
    const imageData = rotatedCopy(layer.image.getImageData(), rotation);

    result.clipping = !!layer.clip;
    result.top = 0;
    result.left = 0;
    result.bottom = imageData.height;
    result.right = imageData.width;
    result.imageData = imageData;
  }

  return result;
}

/**
 * アートワークをPSD形式に変換する
 *
 * @param {import('./CPArtwork.js').default} artwork
 * @param {number} [rotation] - キャンバスの回転 (時計回りに90度単位、0..3)
 * @returns {Uint8Array}
 */
export function save(artwork, rotation = 0, useCompress = false) {
  // 他のソフトのプレビュー用の統合画像
  const fusion = artwork.fusionLayers().getImageData();

  if (!fusion) {
    throw new Error("Failed to get the composite image.");
  }

  // レイヤーに対応していないソフトが表示する統合画像
  const composite = rotatedCopy(fusion, rotation);

  return writePsdUint8Array(
    /** @type {any} */ ({
      width: composite.width,
      height: composite.height,
      imageData: composite,
      children: artwork
        .getLayersRoot()
        .layers.map((layer) => convertLayer(layer, rotation)),
    }),
    {
      compress: useCompress, // ZIP圧縮を使用
      trimImageData: true, // 透明な余白を切り詰める
    },
  );
}
