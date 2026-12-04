import { validPool } from './interval-theory.mjs';

export const DEFAULTS = { min: 1, max: 12, difference: 1, equal: false, startMin: 48, startMax: 59, roots: 'same', direction: 'up' };
export function intervalPairs(settings) {
  const s = { ...DEFAULTS, ...settings };
  if (![s.min, s.max, s.difference, s.startMin, s.startMax].every(Number.isInteger) || s.min < 1 || s.max > 12 || s.min > s.max || s.difference < 1 || s.difference > 11 || s.startMin < 36 || s.startMax > 72 || s.startMin > s.startMax) throw new RangeError('请检查音程范围、最小差值和起音范围。');
  const pool = validPool(Array.from({ length: s.max - s.min + 1 }, (_, i) => s.min + i));
  const pairs = [];
  for (const a of pool) for (const b of pool) if ((s.equal && a === b) || Math.abs(a - b) >= s.difference) pairs.push([a, b]);
  return pairs;
}
export function makeComparison(settings = {}, random = Math.random) {
  const s = { ...DEFAULTS, ...settings }, pairs = intervalPairs(s);
  if (!pairs.length) throw new RangeError('当前设置无法出题：请扩大音程范围、减小差值或开启相等题。');
  const pick = count => Math.min(count - 1, Math.floor(Math.max(0, random()) * count));
  // Balance answer categories so enabling equality does not make it vanishingly rare.
  const categories = ['a', 'b', 'equal'].map(key => pairs.filter(([a,b]) => comparisonAnswer(a,b) === key)).filter(group => group.length);
  const group = categories[pick(categories.length)], [a,b] = group[pick(group.length)];
  const rootA = s.startMin + pick(s.startMax - s.startMin + 1);
  const rootB = s.roots === 'independent' ? s.startMin + pick(s.startMax - s.startMin + 1) : rootA;
  const sign = s.direction === 'down' || (s.direction === 'mixed' && pick(2)) ? -1 : 1;
  return { a: { semitones: a, notes: [rootA, rootA + sign*a] }, b: { semitones: b, notes: [rootB, rootB + sign*b] }, answer: comparisonAnswer(a,b), direction: sign === 1 ? 'up' : 'down' };
}
export const comparisonAnswer = (a,b) => a === b ? 'equal' : a > b ? 'a' : 'b';
