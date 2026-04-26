/**
 * interactive.js — 交互式终端分形探索器
 * 支持键盘导航、缩放、调色板切换、模式切换
 */

'use strict';

const { computeFrame, VIEWPORTS, JULIA_PRESETS, MANDELBROT_SPOTS } = require('./compute');
const { getPalette, PALETTES } = require('./palette');
const {
  renderFrame, renderStatusBar, renderHelp,
  renderJuliaPresets, renderSpots,
  CLEAR, RESET, HIDE_CURSOR, SHOW_CURSOR, cursorTo,
} = require('./render');

// 调色板名称列表
const PALETTE_NAMES = Object.keys(PALETTES);

/**
 * 交互式分形探索器
 */
class FractalExplorer {
  constructor(opts = {}) {
    // 视口参数
    this.mode = opts.mode || 'mandelbrot'; // mandelbrot 或 julia
    this.maxIter = opts.maxIter || 150;

    // 视口范围
    const vp = this.mode === 'mandelbrot' ? VIEWPORTS.mandelbrot : VIEWPORTS.julia;
    this.xMin = opts.xMin ?? vp.xMin;
    this.xMax = opts.xMax ?? vp.xMax;
    this.yMin = opts.yMin ?? vp.yMin;
    this.yMax = opts.yMax ?? vp.yMax;

    // Julia 参数
    this.jcx = opts.jcx ?? -0.7;
    this.jcy = opts.jcy ?? 0.27015;
    this.juliaPresetIdx = 0;
    this.juliaPreset = JULIA_PRESETS[0].name;

    // 调色板
    this.paletteIdx = 0;
    this.paletteName = PALETTE_NAMES[0];
    this.paletteFn = getPalette(this.paletteName);
    this.useColor = true;

    // 终端尺寸（以字符为单位，水平像素 = 终端列数，垂直像素 = 终端行数 * 2）
    this.termCols = opts.cols || process.stdout.columns || 80;
    this.termRows = opts.rows || process.stdout.rows || 24;
    this.pixelWidth = this.termCols;
    this.pixelHeight = (this.termRows - 3) * 2; // 底部留3行给状态栏

    // 状态
    this.running = false;
    this.showHelp = false;
    this.showPresets = false;
    this.showSpots = false;
    this.dirty = true;

    // 计算缩放倍率（相对于默认视口）
    const defVp = VIEWPORTS[this.mode];
    this.zoom = (defVp.xMax - defVp.xMin) / (this.xMax - this.xMin);

    // 渲染数据缓存
    this.frameData = null;

    // 绑定方法
    this._onKey = this._onKey.bind(this);
    this._onResize = this._onResize.bind(this);
  }

  /**
   * 启动交互式模式
   */
  start() {
    this.running = true;

    // 设置原始模式（无需回车即可读取按键）
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.on('data', this._onKey);
    }

    // 监听终端大小变化
    process.stdout.on('resize', this._onResize);

    // 隐藏光标
    process.stdout.write(HIDE_CURSOR);

    // 初始渲染
    this._render();
  }

  /**
   * 停止探索器
   */
  stop() {
    this.running = false;
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(false);
      process.stdin.removeListener('data', this._onKey);
    }
    process.stdout.removeListener('resize', this._onResize);
    process.stdout.write(SHOW_CURSOR);
    process.stdout.write(CLEAR);
  }

  /**
   * 处理按键输入
   */
  _onKey(data) {
    const key = data.toString();

    // 退出
    if (key === 'q' || key === 'Q' || key === '\x03' || key === '\x1b') {
      if (this.showHelp || this.showPresets || this.showSpots) {
        this.showHelp = false;
        this.showPresets = false;
        this.showSpots = false;
        this.dirty = true;
      } else {
        this.stop();
        process.exit(0);
      }
      return;
    }

    // 帮助
    if (key === 'h' || key === 'H') {
      this.showHelp = !this.showHelp;
      this.showPresets = false;
      this.showSpots = false;
      this.dirty = true;
      this._render();
      return;
    }

    if (this.showHelp || this.showPresets || this.showSpots) return;

    // 方向键（pan）
    if (key === '\x1b[A' || key === 'w' || key === 'W') { this._pan(0, -1); return; }  // 上
    if (key === '\x1b[B' || key === 's' || key === 'S') { this._pan(0, 1); return; }   // 下（但 S 是 save）
    if (key === '\x1b[D' || key === 'a' || key === 'A') { this._pan(-1, 0); return; }  // 左
    if (key === '\x1b[C' || key === 'd' || key === 'D') { this._pan(1, 0); return; }   // 右

    // 缩放
    if (key === '+' || key === '=') { this._zoom(0.5); return; }   // 放大
    if (key === '-' || key === '_') { this._zoom(2.0); return; }   // 缩小

    // 重置
    if (key === 'r' || key === 'R') { this._reset(); return; }

    // 模式切换
    if (key === 'm' || key === 'M') { this._switchMode('mandelbrot'); return; }
    if (key === 'j' || key === 'J') { this._switchMode('julia'); return; }

    // 调色板切换
    if (key === 'p' || key === 'P') { this._cyclePalette(); return; }

    // 迭代次数
    if (key === 'i' || key === 'I') { this._changeIter(50); return; }
    if (key === 'k' || key === 'K') { this._changeIter(-50); return; }

    // 颜色模式切换
    if (key === 'c' || key === 'C') { this.useColor = !this.useColor; this.dirty = true; this._render(); return; }

    // 保存
    if (key === 'S') { this._save(); return; }
    if (key === 's') { this._save(); return; }

    // Julia 预设选择 (1-8)
    if (key >= '1' && key <= '8') {
      const idx = parseInt(key) - 1;
      if (this.mode === 'julia' && idx < JULIA_PRESETS.length) {
        const preset = JULIA_PRESETS[idx];
        this.jcx = preset.cx;
        this.jcy = preset.cy;
        this.juliaPresetIdx = idx;
        this.juliaPreset = preset.name;
        this.dirty = true;
        this._render();
      } else if (this.mode === 'mandelbrot' && idx < MANDELBROT_SPOTS.length) {
        const spot = MANDELBROT_SPOTS[idx];
        this._jumpTo(spot.x, spot.y, spot.zoom);
      }
      return;
    }

    // 显示预设列表
    if (key === 'l' || key === 'L') {
      if (this.mode === 'julia') {
        this.showPresets = !this.showPresets;
        this.showSpots = false;
      } else {
        this.showSpots = !this.showSpots;
        this.showPresets = false;
      }
      this.showHelp = false;
      this.dirty = true;
      this._render();
    }
  }

  /**
   * 平移视口
   */
  _pan(dx, dy) {
    const stepX = (this.xMax - this.xMin) * 0.2;
    const stepY = (this.yMax - this.yMin) * 0.2;
    this.xMin += dx * stepX;
    this.xMax += dx * stepX;
    this.yMin += dy * stepY;
    this.yMax += dy * stepY;
    this.dirty = true;
    this._render();
  }

  /**
   * 缩放
   */
  _zoom(factor) {
    const cx = (this.xMin + this.xMax) / 2;
    const cy = (this.yMin + this.yMax) / 2;
    const halfW = (this.xMax - this.xMin) / 2 * factor;
    const halfH = (this.yMax - this.yMin) / 2 * factor;
    this.xMin = cx - halfW;
    this.xMax = cx + halfW;
    this.yMin = cy - halfH;
    this.yMax = cy + halfH;
    this.zoom = (VIEWPORTS[this.mode].xMax - VIEWPORTS[this.mode].xMin) / (this.xMax - this.xMin);
    this.dirty = true;
    this._render();
  }

  /**
   * 跳转到指定坐标和缩放级别
   */
  _jumpTo(x, y, zoom) {
    const defVp = VIEWPORTS.mandelbrot;
    const rangeX = (defVp.xMax - defVp.xMin) / zoom;
    const rangeY = (defVp.yMax - defVp.yMin) / zoom;
    this.xMin = x - rangeX / 2;
    this.xMax = x + rangeX / 2;
    this.yMin = y - rangeY / 2;
    this.yMax = y + rangeY / 2;
    this.zoom = zoom;
    this.dirty = true;
    this._render();
  }

  /**
   * 重置到默认视口
   */
  _reset() {
    const vp = this.mode === 'mandelbrot' ? VIEWPORTS.mandelbrot : VIEWPORTS.julia;
    this.xMin = vp.xMin;
    this.xMax = vp.xMax;
    this.yMin = vp.yMin;
    this.yMax = vp.yMax;
    this.zoom = 1;
    this.dirty = true;
    this._render();
  }

  /**
   * 切换分形模式
   */
  _switchMode(mode) {
    this.mode = mode;
    const vp = mode === 'mandelbrot' ? VIEWPORTS.mandelbrot : VIEWPORTS.julia;
    this.xMin = vp.xMin;
    this.xMax = vp.xMax;
    this.yMin = vp.yMin;
    this.yMax = vp.yMax;
    this.zoom = 1;
    this.dirty = true;
    this._render();
  }

  /**
   * 切换调色板
   */
  _cyclePalette() {
    this.paletteIdx = (this.paletteIdx + 1) % PALETTE_NAMES.length;
    this.paletteName = PALETTE_NAMES[this.paletteIdx];
    this.paletteFn = getPalette(this.paletteName);
    this.dirty = true;
    this._render();
  }

  /**
   * 修改迭代次数
   */
  _changeIter(delta) {
    this.maxIter = Math.max(50, Math.min(2000, this.maxIter + delta));
    this.dirty = true;
    this._render();
  }

  /**
   * 处理终端大小变化
   */
  _onResize() {
    this.termCols = process.stdout.columns || 80;
    this.termRows = process.stdout.rows || 24;
    this.pixelWidth = this.termCols;
    this.pixelHeight = (this.termRows - 3) * 2;
    this.dirty = true;
    this._render();
  }

  /**
   * 保存当前视图为文本文件
   */
  _save() {
    const fs = require('fs');
    const path = require('path');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `fractal-${timestamp}.txt`;
    const filepath = path.join(process.cwd(), filename);

    const frame = renderFrame(
      this.frameData, this.pixelWidth, this.pixelHeight,
      this.maxIter, this.paletteFn, this.useColor
    );

    // 去除 ANSI 转义码
    const clean = frame.replace(/\x1b\[[0-9;]*m/g, '');
    fs.writeFileSync(filepath, clean, 'utf8');

    // 在状态栏显示保存提示
    process.stdout.write(cursorTo(this.termRows, 0));
    process.stdout.write(`  Saved to ${filename}`);
  }

  /**
   * 渲染一帧
   */
  _render() {
    if (!this.dirty) return;
    this.dirty = false;

    if (this.showHelp) {
      process.stdout.write(CLEAR);
      process.stdout.write(renderHelp());
      return;
    }

    if (this.showPresets) {
      process.stdout.write(CLEAR);
      process.stdout.write(renderJuliaPresets(JULIA_PRESETS, this.juliaPresetIdx));
      return;
    }

    if (this.showSpots) {
      process.stdout.write(CLEAR);
      process.stdout.write(renderSpots(MANDELBROT_SPOTS));
      return;
    }

    // 计算分形数据
    this.frameData = computeFrame({
      width: this.pixelWidth,
      height: this.pixelHeight,
      xMin: this.xMin,
      xMax: this.xMax,
      yMin: this.yMin,
      yMax: this.yMax,
      maxIter: this.maxIter,
      mode: this.mode,
      jcx: this.jcx,
      jcy: this.jcy,
    });

    // 渲染
    const frame = renderFrame(
      this.frameData, this.pixelWidth, this.pixelHeight,
      this.maxIter, this.paletteFn, this.useColor
    );

    const status = renderStatusBar({
      mode: this.mode,
      xMin: this.xMin, xMax: this.xMax,
      yMin: this.yMin, yMax: this.yMax,
      maxIter: this.maxIter,
      palette: this.paletteName,
      zoom: this.zoom,
      jcx: this.jcx, jcy: this.jcy,
      juliaPreset: this.juliaPreset,
    });

    // 定位光标到左上角并渲染
    process.stdout.write(cursorTo(0, 0));
    process.stdout.write(frame);
    process.stdout.write('\n');
    process.stdout.write(status);
    process.stdout.write(cursorTo(this.termRows - 1, 0));
    process.stdout.write(RESET);
  }
}

/**
 * 静默渲染一帧（非交互模式）
 * @returns {string} 渲染结果字符串
 */
function renderStatic(opts) {
  const {
    width = 80,
    height = 40,
    maxIter = 150,
    mode = 'mandelbrot',
    palette = 'classic',
    useColor = true,
    xMin, xMax, yMin, yMax,
    jcx, jcy,
  } = opts;

  const vp = mode === 'mandelbrot' ? VIEWPORTS.mandelbrot : VIEWPORTS.julia;
  const frameData = computeFrame({
    width,
    height,
    xMin: xMin ?? vp.xMin,
    xMax: xMax ?? vp.xMax,
    yMin: yMin ?? vp.yMin,
    yMax: yMax ?? vp.yMax,
    maxIter,
    mode,
    jcx: jcx ?? -0.7,
    jcy: jcy ?? 0.27015,
  });

  return renderFrame(frameData, width, height, maxIter, getPalette(palette), useColor);
}

module.exports = { FractalExplorer, renderStatic };
