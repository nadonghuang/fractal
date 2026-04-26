/**
 * index.js — 公共 API 入口
 * 提供编程式接口，方便在其他代码中使用
 */

'use strict';

const { mandelbrot, julia, computeFrame, VIEWPORTS, JULIA_PRESETS, MANDELBROT_SPOTS } = require('./compute');
const { getPalette, PALETTES, iterToColor } = require('./palette');
const { renderFrame, renderStatic: _renderStatic } = require('./interactive');
const { FractalExplorer } = require('./interactive');

module.exports = {
  // 计算
  mandelbrot,
  julia,
  computeFrame,

  // 视口预设
  VIEWPORTS,
  JULIA_PRESETS,
  MANDELBROT_SPOTS,

  // 调色板
  getPalette,
  PALETTES,
  iterToColor,

  // 渲染
  renderFrame,

  // 交互式探索器
  FractalExplorer,
};
