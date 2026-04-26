/**
 * complex.js — 复数运算模块
 * 零依赖的复数算术库，支持加减乘除、模、共轭等
 */

'use strict';

// 创建复数
function complex(re = 0, im = 0) {
  return { re, im };
}

// 加法
function add(a, b) {
  return { re: a.re + b.re, im: a.im + b.im };
}

// 减法
function sub(a, b) {
  return { re: a.re - b.re, im: a.im - b.im };
}

// 乘法 (a+bi)(c+di) = (ac-bd) + (ad+bc)i
function mul(a, b) {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

// 平方 (a+bi)² = (a²-b²) + 2abi
function sq(a) {
  return {
    re: a.re * a.re - a.im * a.im,
    im: 2 * a.re * a.im,
  };
}

// 模平方 |z|² = a² + b²（避免开方，性能更好）
function absSq(a) {
  return a.re * a.re + a.im * a.im;
}

// 模 |z|
function abs(a) {
  return Math.sqrt(absSq(a));
}

// 共轭
function conj(a) {
  return { re: a.re, im: -a.im };
}

// 除法 (a+bi)/(c+di)
function div(a, b) {
  const denom = absSq(b);
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
}

// 从极坐标创建
function fromPolar(r, theta) {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) };
}

// 转字符串
function toString(a, precision = 6) {
  const re = a.re.toFixed(precision);
  const im = a.im.toFixed(precision);
  if (a.im === 0) return re;
  if (a.re === 0) return `${im}i`;
  return `${re} ${a.im >= 0 ? '+' : '-'} ${Math.abs(a.im).toFixed(precision)}i`;
}

module.exports = {
  complex, add, sub, mul, sq, absSq, abs, conj, div, fromPolar, toString,
};
