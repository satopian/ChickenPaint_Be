/*
    litaChix
    https://github.com/satopian/ChickenPaint_Be
    by satopian
    GNU GENERAL PUBLIC LICENSE
    Version 3, 29 June 2007
    <http://www.gnu.org/licenses/>
*/
/*
    PaintBBS NEOの動画(PCH)の末尾にある restore から
    2レイヤーを取り出して CPArtwork を作る
*/
import LZString from "lz-string";
import CPArtwork from "./CPArtwork.js";
import CPColorBmp from "./CPColorBmp.js";
import CPImageLayer from "./CPImageLayer.js";

/**
 * @param {ArrayBuffer} buffer
 * @returns {boolean}
 */
export function isNeoPch(buffer) {
  return String.fromCharCode(...new Uint8Array(buffer.slice(0, 4))) === "NEO ";
}

/**
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
async function loadImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

/**
 * @param {ArrayBuffer} buffer
 * @returns {Promise<CPArtwork>}
 */
export async function loadNeoPch(buffer) {
  const bytes = new Uint8Array(buffer);
  const width = bytes[4] + bytes[5] * 0x100;
  const height = bytes[6] + bytes[7] * 0x100;

  const json = LZString.decompressFromUint8Array(bytes.subarray(12));
  const last = json ? JSON.parse(json).at(-1) : null;
  if (last?.[0] !== "restore" || !last[1] || !last[2]) {
    throw new Error("Unsupported PCH file");
  }
  const images = await Promise.all([loadImage(last[1]), loadImage(last[2])]);

  const artwork = new CPArtwork(width, height);
  const addLayer = (name, source) => {
    const layer = new CPImageLayer(0, 0, name);
    layer.image = CPColorBmp.createFromImage(source);
    artwork.addLayerObject(artwork.getLayersRoot(), layer);
  };

  // NEOの画面と同じ見た目にするため、白の背景を一番下に置く
  const white = document.createElement("canvas");
  white.width = width;
  white.height = height;
  const ctx = white.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get 2D context from canvas");
  }
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);

  addLayer("Background", white);
  images.forEach((image, i) => addLayer(`Layer${i}`, image));
  artwork.selectTopmostVisibleLayer();

  return artwork;
}
