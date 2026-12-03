// Twelve equal-tempered distances; enharmonic names share one answer.
export const INTERVALS = [
  [1, '小二度', 'm2', '《大白鲨》主题', '低音动机中相邻两个不同音，向上半音。'],
  [2, '大二度', 'M2', '《生日快乐》', '开头重复音之后，第一次向上移动。'],
  [3, '小三度', 'm3', '《绿袖子》', '旋律开头两个音，向上小三度。'],
  [4, '大三度', 'M3', '《圣者的行进》', '主旋律开头两个音，向上大三度。'],
  [5, '纯四度', 'P4', '《婚礼合唱》／《奇异恩典》', '两首旋律开头的上行跳进都是纯四度。'],
  [6, '增四／减五度', 'TT', '《辛普森一家》主题', '主题旋律开头的上行三全音。'],
  [7, '纯五度', 'P5', '《小星星》', '开头 C C G G 中，第二个 C 到第一个 G。'],
  [8, '小六度', 'm6', '《The Entertainer》', '主旋律中低音到高音的上行小六度跳进。'],
  [9, '大六度', 'M6', '《My Bonnie Lies over the Ocean》', '旋律开头两个音，向上大六度。'],
  [10, '小七度', 'm7', '《Somewhere》（西区故事）', '主唱旋律开头两个音，向上小七度。'],
  [11, '大七度', 'M7', '《Over the Rainbow》', '取开头第一个与第三个不同音高：跨过八度高音，比较低音与后面的七级音。'],
  [12, '纯八度', 'P8', '《Over the Rainbow》', '主唱旋律开头两个音，相同音名相隔一个八度。'],
].map(([semitones, name, short, song, cue]) => ({ semitones, name, short, song, cue }));

export const DEFAULT_POOL = INTERVALS.map(item => item.semitones);
export const START_NOTES = Array.from({ length: 12 }, (_, i) => 60 + i);
export function validPool(values) {
  return [...new Set(Array.isArray(values) ? values : [])].filter(n => Number.isInteger(n) && n >= 1 && n <= 12).sort((a,b) => a-b);
}
export function makeQuestion(pool, direction = 'mixed', random = Math.random, startNote = null) {
  const allowed = validPool(pool);
  if (!allowed.length) throw new RangeError('Choose at least one interval');
  const pick = count => Math.min(count - 1, Math.floor(Math.max(0, random()) * count));
  const semitones = allowed[pick(allowed.length)];
  const descending = direction === 'down' || (direction !== 'up' && pick(2) === 1);
  if (START_NOTES.includes(startNote)) {
    return { semitones, notes: [startNote, startNote + (descending ? -semitones : semitones)], direction: descending ? 'down' : 'up' };
  }
  // Random mode keeps both notes within C3–C5.
  const low = 48 + pick(25 - semitones);
  return { semitones, notes: descending ? [low + semitones, low] : [low, low + semitones], direction: descending ? 'down' : 'up' };
}
export function noteName(midi) {
  return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][midi % 12] + (Math.floor(midi / 12) - 1);
}
export const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
