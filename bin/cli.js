#!/usr/bin/env node

/**
 * cli.js — Fractal CLI 入口
 * 用法:
 *   fractal              交互式探索模式
 *   fractal --mode julia Julia 集模式
 *   fractal --palette fire  指定调色板
 *   fractal --iter 300      指定迭代次数
 *   fractal --no-color      无颜色 ASCII 模式
 *   fractal --static        静默输出一帧（不进入交互）
 *   fractal --list-palettes 列出所有调色板
 *   fractal --help          显示帮助
 */

'use strict';

const { FractalExplorer, renderStatic } = require('../src/interactive');
const { JULIA_PRESETS, MANDELBROT_SPOTS } = require('../src/compute');
const { PALETTES } = require('../src/palette');

// 解析命令行参数
function parseArgs(argv) {
  const args = {
    mode: 'mandelbrot',
    palette: 'classic',
    maxIter: 150,
    useColor: true,
    interactive: true,
    width: null,
    height: null,
    xMin: null, xMax: null,
    yMin: null, yMax: null,
    jcx: null, jcy: null,
    juliaPreset: null,
    listPalettes: false,
    listPresets: false,
    help: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--mode':
      case '-m':
        args.mode = argv[++i];
        break;
      case '--palette':
      case '-p':
        args.palette = argv[++i];
        break;
      case '--iter':
      case '-i':
        args.maxIter = parseInt(argv[++i]) || 150;
        break;
      case '--no-color':
      case '--ascii':
        args.useColor = false;
        break;
      case '--static':
      case '-s':
        args.interactive = false;
        break;
      case '--width':
      case '-w':
        args.width = parseInt(argv[++i]);
        break;
      case '--height':
        args.height = parseInt(argv[++i]);
        break;
      case '--xmin': args.xMin = parseFloat(argv[++i]); break;
      case '--xmax': args.xMax = parseFloat(argv[++i]); break;
      case '--ymin': args.yMin = parseFloat(argv[++i]); break;
      case '--ymax': args.yMax = parseFloat(argv[++i]); break;
      case '--jcx': args.jcx = parseFloat(argv[++i]); break;
      case '--jcy': args.jcy = parseFloat(argv[++i]); break;
      case '--preset':
        args.juliaPreset = argv[++i];
        break;
      case '--list-palettes':
        args.listPalettes = true;
        break;
      case '--list-presets':
        args.listPresets = true;
        break;
      case '--help':
      case '-h':
        args.help = true;
        break;
      // 快捷模式
      case 'julia':
      case 'j':
        args.mode = 'julia';
        break;
      case 'mandelbrot':
      case 'mb':
        args.mode = 'mandelbrot';
        break;
    }
  }

  return args;
}

// 显示帮助
function showHelp() {
  console.log(`
  🔬 fractal — Interactive Terminal Fractal Explorer

  Usage:
    fractal                    Interactive exploration mode
    fractal julia              Start in Julia set mode
    fractal --static           Render one frame and exit
    fractal --palette fire     Use specific color palette

  Options:
    -m, --mode <mode>          Fractal mode: mandelbrot, julia
    -p, --palette <name>       Color palette (see --list-palettes)
    -i, --iter <n>             Maximum iterations (default: 150)
    -w, --width <n>            Render width in characters
    --height <n>               Render height in characters
    --no-color, --ascii        ASCII-only mode (no colors)
    --static, -s               Non-interactive mode (one frame)
    --xmin <n>                 Viewport X min
    --xmax <n>                 Viewport X max
    --ymin <n>                 Viewport Y min
    --ymax <n>                 Viewport Y max
    --jcx <n>                  Julia parameter c real part
    --jcy <n>                  Julia parameter c imaginary part
    --preset <name|num>        Julia preset name or number (1-8)
    --list-palettes            Show available palettes
    --list-presets             Show Julia set presets
    -h, --help                 Show this help

  Interactive Controls:
    ← → ↑ ↓                   Pan the view
    + / -                      Zoom in / out
    R                          Reset view
    M / J                      Switch Mandelbrot / Julia
    P                          Cycle color palette
    I / K                      Increase / Decrease iterations
    C                          Toggle color mode
    1-8                        Select Julia preset / Mandelbrot spot
    L                          Show preset/spot list
    S                          Save to text file
    H                          Show help
    Q / Esc                    Quit

  Examples:
    fractal                                # Interactive Mandelbrot
    fractal julia                          # Interactive Julia
    fractal --palette neon                 # Neon color scheme
    fractal --static --no-color            # ASCII art to stdout
    fractal --static --palette fire > out  # Save fire-colored frame
    echo "mandelbrot" | fractal --static   # Pipe-friendly

  Part of the forge daily creative project series.
  `);
}

// 显示调色板列表
function listPalettes() {
  console.log('\n  Available Color Palettes:\n');
  for (const [key, p] of Object.entries(PALETTES)) {
    console.log(`    ${key.padEnd(12)} — ${p.name.padEnd(12)} ${p.desc}`);
  }
  console.log('');
}

// 显示 Julia 预设列表
function listPresets() {
  console.log('\n  Julia Set Presets:\n');
  JULIA_PRESETS.forEach((p, i) => {
    console.log(`    ${(i + 1 + '.').padEnd(4)} ${p.name.padEnd(16)} c = ${p.cx} + ${p.cy}i`);
  });
  console.log('\n  Interesting Mandelbrot Locations:\n');
  MANDELBROT_SPOTS.forEach((s, i) => {
    console.log(`    ${(i + 1 + '.').padEnd(4)} ${s.name.padEnd(20)} zoom ${s.zoom}x`);
  });
  console.log('');
}

// 主函数
function main() {
  const args = parseArgs(process.argv);

  if (args.help) {
    showHelp();
    return;
  }

  if (args.listPalettes) {
    listPalettes();
    return;
  }

  if (args.listPresets) {
    listPresets();
    return;
  }

  // 应用 Julia 预设
  if (args.juliaPreset) {
    const num = parseInt(args.juliaPreset);
    if (num >= 1 && num <= JULIA_PRESETS.length) {
      const preset = JULIA_PRESETS[num - 1];
      args.jcx = preset.cx;
      args.jcy = preset.cy;
    } else {
      const preset = JULIA_PRESETS.find(p =>
        p.name.toLowerCase() === args.juliaPreset.toLowerCase()
      );
      if (preset) {
        args.jcx = preset.cx;
        args.jcy = preset.cy;
      }
    }
  }

  // 静默模式
  if (!args.interactive) {
    const output = renderStatic({
      width: args.width || process.stdout.columns || 80,
      height: args.height || (process.stdout.rows ? (process.stdout.rows - 2) * 2 : 40),
      maxIter: args.maxIter,
      mode: args.mode,
      palette: args.palette,
      useColor: args.useColor,
      xMin: args.xMin, xMax: args.xMax,
      yMin: args.yMin, yMax: args.yMax,
      jcx: args.jcx, jcy: args.jcy,
    });
    console.log(output);
    return;
  }

  // 检查终端是否支持交互
  if (!process.stdin.isTTY) {
    // 非终端模式，回退到静态输出
    const output = renderStatic({
      width: args.width || 80,
      height: args.height || 40,
      maxIter: args.maxIter,
      mode: args.mode,
      palette: args.palette,
      useColor: args.useColor,
    });
    console.log(output);
    return;
  }

  // 交互模式
  const explorer = new FractalExplorer({
    mode: args.mode,
    maxIter: args.maxIter,
    palette: args.palette,
    useColor: args.useColor,
    cols: args.width || process.stdout.columns,
    rows: args.height || process.stdout.rows,
    xMin: args.xMin, xMax: args.xMax,
    yMin: args.yMin, yMax: args.yMax,
    jcx: args.jcx, jcy: args.jcy,
  });

  // 处理退出信号
  process.on('SIGINT', () => {
    explorer.stop();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    explorer.stop();
    process.exit(0);
  });

  explorer.start();
}

main();
