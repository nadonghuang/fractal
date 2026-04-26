/**
 * render.js — 终端渲染模块
 * 使用 ANSI True Color 转义序列和 Unicode 块字符渲染分形
 * 每两个像素行合并为一个终端行（使用 ▀ 和背景色），实现更高分辨率
 */

'use strict';

const { iterToColor } = require('./palette');

// ANSI 转义码
const ESC = '\x1b[';
const RESET = `${ESC}0m`;
const CLEAR = `${ESC}2J${ESC}H`;
const HIDE_CURSOR = `${ESC}?25l`;
const SHOW_CURSOR = `${ESC}?25h`;

/**
 * True Color 前景色
 */
function fg(r, g, b) {
  return `${ESC}38;2;${r};${g};${b}m`;
}

/**
 * True Color 背景色
 */
function bg(r, g, b) {
  return `${ESC}48;2;${r};${g};${b}m`;
}

/**
 * 光标定位
 */
function cursorTo(row, col) {
  return `${ESC}${row + 1};${col + 1}H`;
}

/**
 * 将分形数据渲染为终端字符串
 * 使用 Unicode 半块字符 (▀) 实现双倍垂直分辨率：
 *   上半部分 ▀ 用前景色，下半部分用背景色
 * @param {Float64Array} data - 平滑迭代值数组
 * @param {number} width - 数据宽度
 * @param {number} height - 数据高度
 * @param {number} maxIter - 最大迭代
 * @param {Function} paletteFn - 调色板函数
 * @param {boolean} useColor - 是否使用颜色
 * @returns {string} 终端渲染字符串
 */
function renderFrame(data, width, height, maxIter, paletteFn, useColor = true) {
  const lines = [];

  // 每两行合并为一行终端输出
  for (let row = 0; row < height - 1; row += 2) {
    let line = '';
    for (let col = 0; col < width; col++) {
      const topIter = data[row * width + col];
      const botIter = data[(row + 1) * width + col];

      if (useColor) {
        const topColor = iterToColor(topIter, maxIter, paletteFn);
        const botColor = iterToColor(botIter, maxIter, paletteFn);

        if (topColor && botColor) {
          // 上半部分（前景色）+ 下半部分（背景色）
          line += fg(topColor.r, topColor.g, topColor.b);
          line += bg(botColor.r, botColor.g, botColor.b);
          line += '▀';
        } else if (topColor) {
          // 下半部分是集合内部（黑色）
          line += fg(topColor.r, topColor.g, topColor.b);
          line += bg(0, 0, 0);
          line += '▀';
        } else if (botColor) {
          // 上半部分是集合内部
          line += fg(0, 0, 0);
          line += bg(botColor.r, botColor.g, botColor.b);
          line += '▀';
        } else {
          // 两部分都是集合内部
          line += fg(0, 0, 0);
          line += bg(0, 0, 0);
          line += '▀';
        }
      } else {
        // 无颜色模式：使用 ASCII 密度字符
        const topChar = iterToAscii(topIter, maxIter);
        line += topChar;
      }
    }
    if (useColor) line += RESET;
    lines.push(line);
  }

  // 处理奇数高度的情况
  if (height % 2 === 1) {
    const row = height - 1;
    let line = '';
    for (let col = 0; col < width; col++) {
      const iter = data[row * width + col];
      if (useColor) {
        const color = iterToColor(iter, maxIter, paletteFn);
        if (color) {
          line += bg(color.r, color.g, color.b);
          line += ' ';
        } else {
          line += bg(0, 0, 0);
          line += ' ';
        }
      } else {
        line += iterToAscii(iter, maxIter);
      }
    }
    if (useColor) line += RESET;
    lines.push(line);
  }

  return lines.join('\n');
}

/**
 * 迭代值到 ASCII 字符的映射
 */
const ASCII_CHARS = ' .\'`^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';

/**
 * 将迭代值映射为 ASCII 字符
 */
function iterToAscii(smoothIter, maxIter) {
  if (smoothIter >= maxIter) return ' ';
  const idx = Math.floor((smoothIter / maxIter) * (ASCII_CHARS.length - 1));
  return ASCII_CHARS[Math.min(idx, ASCII_CHARS.length - 1)];
}

/**
 * 渲染状态信息栏
 */
function renderStatusBar(state) {
  const {
    mode, xMin, xMax, yMin, yMax,
    maxIter, palette, zoom,
    jcx, jcy, juliaPreset,
  } = state;

  const cx = ((xMin + xMax) / 2).toFixed(8);
  const cy = ((yMin + yMax) / 2).toFixed(8);
  const zoomStr = zoom.toFixed(1);

  const lines = [];

  // 模式标识
  if (mode === 'mandelbrot') {
    lines.push(`  Mandelbrot Set │ Center: (${cx}, ${cy}) │ Zoom: ${zoomStr}x │ Iter: ${maxIter}`);
  } else {
    const presetName = juliaPreset || 'Custom';
    lines.push(`  Julia Set (${presetName}: c = ${jcx} + ${jcy}i) │ Center: (${cx}, ${cy}) │ Zoom: ${zoomStr}x`);
  }

  // 控制提示
  lines.push(`  Palette: ${palette} │ ←→↑↓ Pan │ +/- Zoom │ M/J Switch │ P Palette │ Q Quit`);

  return lines.map(l => `${ESC}1m${ESC}37m${l}${RESET}`).join('\n');
}

/**
 * 渲染帮助信息
 */
function renderHelp() {
  const help = [
    '',
    '  ╔══════════════════════════════════════════════╗',
    '  ║          🔬 Fractal Explorer Controls         ║',
    '  ╠══════════════════════════════════════════════╣',
    '  ║  ← → ↑ ↓    Pan view                        ║',
    '  ║  + / =      Zoom in                         ║',
    '  ║  - / _      Zoom out                        ║',
    '  ║  Z          Zoom to cursor (mouse click)     ║',
    '  ║  R          Reset to default view            ║',
    '  ║  M          Switch to Mandelbrot set         ║',
    '  ║  J          Switch to Julia set              ║',
    '  ║  1-8        Select Julia preset              ║',
    '  ║  P          Cycle color palette              ║',
    '  ║  I / D      Increase / Decrease iterations   ║',
    '  ║  S          Save as text file                ║',
    '  ║  C          Toggle color mode                ║',
    '  ║  H          Toggle this help                 ║',
    '  ║  Q / Esc    Quit                             ║',
    '  ╚══════════════════════════════════════════════╝',
    '',
  ];
  return help.join('\n');
}

/**
 * 渲染 Julia 预设列表
 */
function renderJuliaPresets(presets, currentIdx) {
  const lines = ['  Julia Set Presets:', ''];
  presets.forEach((p, i) => {
    const marker = i === currentIdx ? ' ◀' : '  ';
    lines.push(`    ${i + 1}. ${p.name.padEnd(14)} c = ${p.cx} + ${p.cy}i${marker}`);
  });
  lines.push('');
  lines.push('  Press 1-8 to select, Esc to close');
  return lines.join('\n');
}

/**
 * 渲染 Mandelbrot 探索点列表
 */
function renderSpots(spots) {
  const lines = ['  Interesting Mandelbrot Locations:', ''];
  spots.forEach((s, i) => {
    lines.push(`    ${i + 1}. ${s.name.padEnd(20)} zoom ${s.zoom}x`);
  });
  lines.push('');
  lines.push('  Press number to jump, Esc to close');
  return lines.join('\n');
}

module.exports = {
  renderFrame,
  renderStatusBar,
  renderHelp,
  renderJuliaPresets,
  renderSpots,
  CLEAR,
  RESET,
  HIDE_CURSOR,
  SHOW_CURSOR,
  cursorTo,
  fg,
  bg,
};
