/**
 * compute.js — 分形计算核心模块
 * 计算 Mandelbrot 集和 Julia 集，使用平滑着色算法
 */

'use strict';

const { complex, mul, sq, absSq, abs, add } = require('./complex');

/**
 * 计算 Mandelbrot 集中一个点的迭代次数
 * z_{n+1} = z_n² + c，其中 c 是复平面上的点，z_0 = 0
 * @param {number} cx - c 的实部
 * @param {number} cy - c 的虚部
 * @param {number} maxIter - 最大迭代次数
 * @returns {{ iterations: number, smooth: number }} 迭代次数和平滑值
 */
function mandelbrot(cx, cy, maxIter) {
  let zx = 0, zy = 0;
  let zx2 = 0, zy2 = 0;
  let i = 0;

  while (i < maxIter && zx2 + zy2 <= 4) {
    zy = 2 * zx * zy + cy;
    zx = zx2 - zy2 + cx;
    zx2 = zx * zx;
    zy2 = zy * zy;
    i++;
  }

  if (i === maxIter) {
    return { iterations: maxIter, smooth: maxIter };
  }

  // 平滑着色：n + 1 - log(log(|z|)) / log(2)
  const modulus = Math.sqrt(zx2 + zy2);
  const smooth = i + 1 - Math.log(Math.log(modulus)) / Math.log(2);

  return { iterations: i, smooth: Math.max(0, smooth) };
}

/**
 * 计算 Julia 集中一个点的迭代次数
 * z_{n+1} = z_n² + c，其中 z_0 是复平面上的点，c 是常数
 * @param {number} zx - z 的实部
 * @param {number} zy - z 的虚部
 * @param {number} cx - c 的实部（Julia 参数）
 * @param {number} cy - c 的虚部（Julia 参数）
 * @param {number} maxIter - 最大迭代次数
 */
function julia(zx, zy, cx, cy, maxIter) {
  let zx2 = zx * zx, zy2 = zy * zy;
  let i = 0;

  while (i < maxIter && zx2 + zy2 <= 4) {
    zy = 2 * zx * zy + cy;
    zx = zx2 - zy2 + cx;
    zx2 = zx * zx;
    zy2 = zy * zy;
    i++;
  }

  if (i === maxIter) {
    return { iterations: maxIter, smooth: maxIter };
  }

  const modulus = Math.sqrt(zx2 + zy2);
  const smooth = i + 1 - Math.log(Math.log(modulus)) / Math.log(2);

  return { iterations: i, smooth: Math.max(0, smooth) };
}

/**
 * 计算一个区域的分形数据
 * @param {object} opts - 计算选项
 * @returns {Float64Array} 平滑迭代值数组
 */
function computeFrame(opts) {
  const {
    width, height,         // 像素尺寸
    maxIter = 150,         // 最大迭代
    mode = 'mandelbrot',   // 模式: mandelbrot / julia
    jcx = -0.7,            // Julia 参数 c 的实部
    jcy = 0.27015,         // Julia 参数 c 的虚部
  } = opts;

  // 视口范围（未指定时使用模式默认值）
  const vp = mode === 'mandelbrot' ? VIEWPORTS.mandelbrot : VIEWPORTS.julia;
  const xMin = opts.xMin ?? vp.xMin;
  const xMax = opts.xMax ?? vp.xMax;
  const yMin = opts.yMin ?? vp.yMin;
  const yMax = opts.yMax ?? vp.yMax;

  const result = new Float64Array(width * height);
  const dx = (xMax - xMin) / width;
  const dy = (yMax - yMin) / height;

  for (let row = 0; row < height; row++) {
    const y = yMin + row * dy;
    for (let col = 0; col < width; col++) {
      const x = xMin + col * dx;

      let res;
      if (mode === 'julia') {
        res = julia(x, y, jcx, jcy, maxIter);
      } else {
        res = mandelbrot(x, y, maxIter);
      }

      result[row * width + col] = res.smooth;
    }
  }

  return result;
}

/**
 * 默认视口范围
 */
const VIEWPORTS = {
  // 经典 Mandelbrot 全景
  mandelbrot: { xMin: -2.5, xMax: 1.0, yMin: -1.2, yMax: 1.2 },
  // Julia 集（使用经典参数 c = -0.7 + 0.27015i）
  julia: { xMin: -2.0, xMax: 2.0, yMin: -1.5, yMax: 1.5 },
};

/**
 * 有趣的 Julia 集参数预设
 */
const JULIA_PRESETS = [
  { name: 'Classic',       cx: -0.7,     cy: 0.27015 },
  { name: 'Lightning',     cx: -0.8,     cy: 0.156   },
  { name: 'Spiral',        cx: 0.285,    cy: 0.01    },
  { name: 'Dendrite',      cx: 0.0,      cy: 1.0     },
  { name: 'Rabbit',        cx: -0.123,   cy: 0.745   },
  { name: 'San Marco',     cx: -0.75,    cy: 0.0     },
  { name: 'Siegel Disk',   cx: -0.391,   cy: -0.587  },
  { name: 'Dragon',        cx: 0.36,     cy: 0.1     },
];

/**
 * 有趣的 Mandelbrot 探索坐标（缩放目标点）
 */
const MANDELBROT_SPOTS = [
  { name: 'Seahorse Valley',    x: -0.747,    y: 0.1,      zoom: 50   },
  { name: 'Elephant Valley',    x: 0.282,     y: 0.01,     zoom: 30   },
  { name: 'Spiral Island',      x: -0.0452,   y: 0.9868,   zoom: 100  },
  { name: 'Double Spiral',      x: -0.7436,   y: 0.1319,   zoom: 200  },
  { name: 'Mini Mandelbrot',    x: -1.749,    y: 0.0,      zoom: 500  },
  { name: 'Antenna',            x: -1.4017,   y: 0.0,      zoom: 50   },
  { name: 'Starfish',           x: -0.374,    y: 0.658,    zoom: 80   },
];

module.exports = {
  mandelbrot,
  julia,
  computeFrame,
  VIEWPORTS,
  JULIA_PRESETS,
  MANDELBROT_SPOTS,
};
