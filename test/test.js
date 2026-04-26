/**
 * test.js — 单元测试
 * 测试分形计算、调色板、渲染等核心功能
 */

'use strict';

const assert = require('assert');
const path = require('path');

// 添加 src 到模块路径
const { mandelbrot, julia, computeFrame, VIEWPORTS, JULIA_PRESETS, MANDELBROT_SPOTS } = require('../src/compute');
const { getPalette, PALETTES, iterToColor, hslToRgb, paletteClassic, paletteFire } = require('../src/palette');
const { renderFrame, renderHelp } = require('../src/render');
const { complex, add, sub, mul, sq, absSq, abs, conj, div } = require('../src/complex');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (err) {
    failed++;
    console.log(`  ❌ ${name}: ${err.message}`);
  }
}

console.log('\n🔬 Fractal Test Suite\n');

// === 复数运算 ===
console.log('📦 Complex Numbers:');

test('complex creation', () => {
  const z = complex(3, 4);
  assert.strictEqual(z.re, 3);
  assert.strictEqual(z.im, 4);
});

test('complex addition', () => {
  const result = add(complex(1, 2), complex(3, 4));
  assert.strictEqual(result.re, 4);
  assert.strictEqual(result.im, 6);
});

test('complex multiplication', () => {
  // (1+i)(1+i) = 2i
  const result = mul(complex(1, 1), complex(1, 1));
  assert.strictEqual(result.re, 0);
  assert.strictEqual(result.im, 2);
});

test('complex square', () => {
  const result = sq(complex(3, 4));
  assert.strictEqual(result.re, -7); // 9-16 = -7
  assert.strictEqual(result.im, 24);  // 2*3*4 = 24
});

test('complex abs', () => {
  const result = abs(complex(3, 4));
  assert.strictEqual(result, 5);
});

test('complex conjugate', () => {
  const result = conj(complex(3, -4));
  assert.strictEqual(result.re, 3);
  assert.strictEqual(result.im, 4);
});

test('complex division', () => {
  const result = div(complex(1, 0), complex(1, 0));
  assert.strictEqual(result.re, 1);
  assert.strictEqual(result.im, 0);
});

// === Mandelbrot 计算 ===
console.log('\n🧮 Mandelbrot Computation:');

test('mandelbrot: origin is in set', () => {
  const result = mandelbrot(0, 0, 100);
  assert.strictEqual(result.iterations, 100);
});

test('mandelbrot: point far outside set', () => {
  const result = mandelbrot(10, 10, 100);
  assert.strictEqual(result.iterations, 1);
});

test('mandelbrot: classic point (-1, 0) is in set', () => {
  const result = mandelbrot(-1, 0, 100);
  assert.strictEqual(result.iterations, 100);
});

test('mandelbrot: smooth value is finite', () => {
  const result = mandelbrot(0.5, 0.5, 100);
  assert.ok(isFinite(result.smooth));
  assert.ok(result.smooth >= 0);
});

test('mandelbrot: smooth equals iterations for set interior', () => {
  const result = mandelbrot(0, 0, 50);
  assert.strictEqual(result.smooth, 50);
});

// === Julia 计算 ===
console.log('\n🌀 Julia Set:');

test('julia: origin with c = -0.7+0.27i', () => {
  const result = julia(0, 0, -0.7, 0.27015, 100);
  assert.ok(result.iterations > 0);
  assert.ok(isFinite(result.smooth));
});

test('julia: far away point escapes quickly', () => {
  const result = julia(10, 10, -0.7, 0.27015, 100);
  assert.ok(result.iterations <= 1);
});

// === 帧计算 ===
console.log('\n🖼️  Frame Computation:');

test('computeFrame returns correct size', () => {
  const data = computeFrame({ width: 10, height: 8, maxIter: 50 });
  assert.strictEqual(data.length, 80);
});

test('computeFrame: all values are non-negative', () => {
  const data = computeFrame({ width: 20, height: 10, maxIter: 50 });
  for (let i = 0; i < data.length; i++) {
    assert.ok(data[i] >= 0, `Negative value at index ${i}: ${data[i]}`);
  }
});

test('computeFrame: julia mode', () => {
  const data = computeFrame({
    width: 10, height: 10, maxIter: 50,
    mode: 'julia', jcx: -0.7, jcy: 0.27015,
  });
  assert.strictEqual(data.length, 100);
});

// === 调色板 ===
console.log('\n🎨 Palette:');

test('hslToRgb: red', () => {
  const rgb = hslToRgb(0, 1, 0.5);
  assert.strictEqual(rgb.r, 255);
  assert.strictEqual(rgb.g, 0);
  assert.strictEqual(rgb.b, 0);
});

test('hslToRgb: green', () => {
  const rgb = hslToRgb(120, 1, 0.5);
  assert.strictEqual(rgb.r, 0);
  assert.strictEqual(rgb.g, 255);
  assert.strictEqual(rgb.b, 0);
});

test('hslToRgb: blue', () => {
  const rgb = hslToRgb(240, 1, 0.5);
  assert.strictEqual(rgb.r, 0);
  assert.strictEqual(rgb.g, 0);
  assert.strictEqual(rgb.b, 255);
});

test('paletteClassic returns valid RGB', () => {
  for (let t = 0; t < 1; t += 0.1) {
    const c = paletteClassic(t);
    assert.ok(c.r >= 0 && c.r <= 255);
    assert.ok(c.g >= 0 && c.g <= 255);
    assert.ok(c.b >= 0 && c.b <= 255);
  }
});

test('paletteFire returns valid RGB', () => {
  for (let t = 0; t < 1; t += 0.1) {
    const c = paletteFire(t);
    assert.ok(c.r >= 0 && c.r <= 255);
    assert.ok(c.g >= 0 && c.g <= 255);
    assert.ok(c.b >= 0 && c.b <= 255);
  }
});

test('iterToColor: max iterations returns null', () => {
  const color = iterToColor(150, 150, paletteClassic);
  assert.strictEqual(color, null);
});

test('iterToColor: valid iteration returns color', () => {
  const color = iterToColor(50, 150, paletteClassic);
  assert.ok(color);
  assert.ok(typeof color.r === 'number');
});

test('all palettes are valid functions', () => {
  for (const name of Object.keys(PALETTES)) {
    const fn = getPalette(name);
    const c = fn(0.5);
    assert.ok(c.r >= 0 && c.r <= 255, `Palette ${name} invalid R`);
    assert.ok(c.g >= 0 && c.g <= 255, `Palette ${name} invalid G`);
    assert.ok(c.b >= 0 && c.b <= 255, `Palette ${name} invalid B`);
  }
});

// === 渲染 ===
console.log('\n🖥️  Rendering:');

test('renderFrame produces non-empty string', () => {
  const data = computeFrame({ width: 20, height: 10, maxIter: 50 });
  const output = renderFrame(data, 20, 10, 50, paletteClassic, true);
  assert.ok(output.length > 0);
  assert.ok(output.includes('▀')); // 应包含 Unicode 块字符
});

test('renderFrame ascii mode works', () => {
  const data = computeFrame({ width: 20, height: 10, maxIter: 50 });
  const output = renderFrame(data, 20, 10, 50, paletteClassic, false);
  assert.ok(output.length > 0);
  // 不应包含 True Color 转义码
  assert.ok(!output.includes('\x1b[38;2'));
});

test('renderHelp returns string', () => {
  const help = renderHelp();
  assert.ok(help.includes('Controls'));
  assert.ok(help.includes('Zoom'));
});

// === 预设数据 ===
console.log('\n📋 Presets:');

test('VIEWPORTS has mandelbrot and julia', () => {
  assert.ok(VIEWPORTS.mandelbrot);
  assert.ok(VIEWPORTS.julia);
  assert.ok(VIEWPORTS.mandelbrot.xMin < VIEWPORTS.mandelbrot.xMax);
  assert.ok(VIEWPORTS.julia.yMin < VIEWPORTS.julia.yMax);
});

test('JULIA_PRESETS has 8 presets', () => {
  assert.strictEqual(JULIA_PRESETS.length, 8);
  JULIA_PRESETS.forEach(p => {
    assert.ok(p.name);
    assert.ok(typeof p.cx === 'number');
    assert.ok(typeof p.cy === 'number');
  });
});

test('MANDELBROT_SPOTS has 7 spots', () => {
  assert.strictEqual(MANDELBROT_SPOTS.length, 7);
  MANDELBROT_SPOTS.forEach(s => {
    assert.ok(s.name);
    assert.ok(typeof s.x === 'number');
    assert.ok(typeof s.y === 'number');
    assert.ok(s.zoom > 0);
  });
});

// === 汇总 ===
console.log(`\n${'─'.repeat(40)}`);
console.log(`  Results: ${passed} passed, ${failed} failed`);
console.log(`${'─'.repeat(40)}\n`);

process.exit(failed > 0 ? 1 : 0);
