// Quarter-note BPM. Changing either subdivision never changes the bar length.
export const barSeconds = bpm => 240 / bpm;

// One cursor per hand, with beat zero at the end of the count-in. Work in
// elapsed milliseconds across all bars so an early downbeat can cross a wrap.
export class Lane {
  constructor(barMs, count) {
    this.step = barMs / count;
    this.window = Math.min(150, this.step / 2);
    this.next = this.hits = this.misses = this.extra = this.error = 0;
  }

  // Account for skipped beats in constant time, including after a dropped frame.
  expire(ms) {
    const skipped = Math.max(0, Math.ceil((ms - this.window) / this.step) - this.next);
    this.next += skipped;
    this.misses += skipped;
    return skipped;
  }

  tap(ms) {
    if (ms < -this.window) return null;
    const index = Math.round(ms / this.step);
    const delta = ms - index * this.step;
    const skipped = this.expire(ms);
    if (index < this.next || Math.abs(delta) > this.window) {
      this.extra++;
      return {delta, skipped, hit:false};
    }
    // A midpoint tie goes to the later beat, never to both.
    const tied = index - this.next;
    this.misses += tied;
    this.next = index + 1;
    this.hits++;
    this.error += Math.abs(delta);
    return {delta, skipped:skipped + tied, hit:true};
  }
}
