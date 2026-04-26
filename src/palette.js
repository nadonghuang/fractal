/**
 * palette.js — 调色板模块
 * 多种分形着色方案：经典蓝色、火焰、极光、灰度等
 */

'use strict';

/**
 * HSL 转 RGB
 * @param {number} h - 色相 [0, 360)
 * @param {number} s - 饱和度 [0, 1]
 * @param {number} l - 亮度 [0, 1]
 * @returns {{ r, g, b }} RGB 值 [0, 255]
 */
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r, g, b;

  if (h < 60)      { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else              { r = c; g = 0; b = x; }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

/**
 * 经典 Ultra Fractal 蓝色调色板
 */
function paletteClassic(t) {
  if (t < 0) t = 0;
  t = t % 1;
  // 使用三角函数生成周期性颜色
  const r = Math.round(9 * (1 - t) * t * t * t * 255);
  const g = Math.round(15 * (1 - t) * (1 - t) * t * t * 255);
  const b = Math.round(8.5 * (1 - t) * (1 - t) * (1 - t) * t * 255);
  return { r: Math.min(255, r), g: Math.min(255, g), b: Math.min(255, b) };
}

/**
 * 火焰调色板（黑→红→橙→黄→白）
 */
function paletteFire(t) {
  if (t < 0) t = 0;
  t = t % 1;
  return {
    r: Math.min(255, Math.round(t < 0.5 ? t * 2 * 255 : 255)),
    g: Math.min(255, Math.round(t < 0.5 ? 0 : (t - 0.5) * 2 * 255)),
    b: Math.min(255, Math.round(t < 0.75 ? 0 : (t - 0.75) * 4 * 200)),
  };
}

/**
 * 极光调色板（青→绿→紫→蓝）
 */
function paletteAurora(t) {
  if (t < 0) t = 0;
  t = t % 1;
  const hue = 120 + t * 200; // 从绿色到紫色
  return hslToRgb(hue, 0.8, 0.4 + t * 0.3);
}

/**
 * 海洋调色板（深蓝→青→白）
 */
function paletteOcean(t) {
  if (t < 0) t = 0;
  t = t % 1;
  const hue = 200 + t * 40;
  return hslToRgb(hue, 0.9 - t * 0.3, 0.2 + t * 0.6);
}

/**
 * 霓虹调色板（高饱和度彩虹）
 */
function paletteNeon(t) {
  if (t < 0) t = 0;
  t = t % 1;
  const hue = t * 360;
  return hslToRgb(hue, 1.0, 0.5);
}

/**
 * 大地调色板（棕→绿→金）
 */
function paletteEarth(t) {
  if (t < 0) t = 0;
  t = t % 1;
  const hue = 30 + t * 90; // 从橙色到绿色
  return hslToRgb(hue, 0.7, 0.25 + t * 0.4);
}

/**
 * 灰度调色板
 */
function paletteGrayscale(t) {
  if (t < 0) t = 0;
  t = t % 1;
  const v = Math.round(t * 255);
  return { r: v, g: v, b: v };
}

/**
 * 分形科学调色板（基于 Bernstein 多项式）
 */
function paletteScientific(t) {
  if (t < 0) t = 0;
  t = t % 1;
  // Bernstein 多项式颜色插值
  const r = Math.round(255 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (t + 0.0))));
  const g = Math.round(255 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (t + 0.33))));
  const b = Math.round(255 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (t + 0.67))));
  return { r, g, b };
}

/**
 * 调色板映射表
 */
const PALETTES = {
  classic:    { fn: paletteClassic,    name: 'Classic',    desc: 'Ultra Fractal inspired blue palette' },
  fire:       { fn: paletteFire,       name: 'Fire',       desc: 'Black → Red → Orange → Yellow → White' },
  aurora:     { fn: paletteAurora,     name: 'Aurora',     desc: 'Cyan → Green → Purple → Blue' },
  ocean:      { fn: paletteOcean,      name: 'Ocean',      desc: 'Deep blue → Cyan → White' },
  neon:       { fn: paletteNeon,       name: 'Neon',       desc: 'High saturation rainbow' },
  earth:      { fn: paletteEarth,      name: 'Earth',      desc: 'Brown → Green → Gold' },
  gray:       { fn: paletteGrayscale,  name: 'Grayscale',  desc: 'Black and white' },
  scientific: { fn: paletteScientific, name: 'Scientific', desc: 'Cosine-based periodic palette' },
};

/**
 * 获取调色板函数
 */
function getPalette(name) {
  const p = PALETTES[name];
  return p ? p.fn : paletteClassic;
}

/**
 * 将平滑迭代值映射为 RGB 颜色
 * @param {number} smoothIter - 平滑迭代值
 * @param {number} maxIter - 最大迭代
 * @param {Function} paletteFn - 调色板函数
 * @returns {{ r, g, b } | null} RGB 颜色（集合内部返回 null）
 */
function iterToColor(smoothIter, maxIter, paletteFn) {
  // 集合内部（达到最大迭代）渲染为黑色
  if (smoothIter >= maxIter) return null;

  // 归一化到 [0, 1) 区间，使用对数缩放让细节更丰富
  const t = (smoothIter % 32) / 32;
  return paletteFn(t);
}

module.exports = {
  hslToRgb,
  PALETTES,
  getPalette,
  iterToColor,
  paletteClassic,
  paletteFire,
  paletteAurora,
  paletteOcean,
  paletteNeon,
  paletteEarth,
  paletteGrayscale,
  paletteScientific,
};
