// A bar is one string of attacks and silences, read left to right.
export function preset(name, sub) {
  const size = sub * 4;
  const bar = predicate => Array.from({length: size}, (_, i) => predicate(i) ? '1' : '0').join('');
  if (name === 'switch') return [bar(i => i % (2 * sub) === 0), '1'.repeat(size)];
  if (name === 'offbeat') return [bar(i => i % sub === 0), bar(i => i % sub === sub / 2)];
  return [(sub === 4 ? '10x0' : '1x').repeat(4)];
}

export function randomPattern({sub, bars, rests, mutes}, previous = [], random = Math.random) {
  const size = sub * 4;
  const pattern = Array.from({length: bars}, () => {
    const notes = [...('1'.repeat(size - rests - mutes) + '0'.repeat(rests) + 'x'.repeat(mutes))];
    for (let i = size - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [notes[i], notes[j]] = [notes[j], notes[i]];
    }
    return notes.join('');
  });
  // Guarantee a change when possible, even for a bar with just one rest.
  if (pattern.join('|') === previous.join('|')) {
    const notes = [...pattern[0]];
    const j = notes.findIndex(note => note !== notes[0]);
    if (j > 0) {
      [notes[0], notes[j]] = [notes[j], notes[0]];
      pattern[0] = notes.join('');
    }
  }
  return pattern;
}

// The audio scheduler can be ahead of the visible score at a changeover.
// Both must read the same generated bars without changing the displayed group early.
export function sequence(initial, repeats, generate) {
  const length = initial.length * initial[0].length;
  const groups = new Map([[0, initial]]);
  function group(index) {
    if (!groups.has(index)) groups.set(index, generate(groups.get(index - 1)));
    return groups.get(index);
  }
  return {
    at(step) {
      const round = Math.floor(step / length);
      const index = Math.floor(round / repeats);
      return {index, round, pattern: group(index), slot: step % length};
    },
    preview(index) {
      for (const key of groups.keys()) if (key < index) groups.delete(key);
      return repeats === Infinity ? null : group(index + 1);
    }
  };
}
