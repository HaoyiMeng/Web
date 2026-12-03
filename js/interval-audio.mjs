import { frequency } from './interval-theory.mjs';

export function createIntervalAudio() {
  let context, master, timer, complete;
  let generation = 0;
  let volume = 0.35;
  const voices = new Set();
  function stop() {
    generation++;
    clearTimeout(timer);
    complete?.(false);
    complete = null;
    for (const { oscillator, envelope } of voices) {
      try { oscillator.stop(); } catch { /* Already ended. */ }
      oscillator.disconnect(); envelope.disconnect();
    }
    voices.clear();
  }
  function setVolume(value) {
    volume = Math.max(0, Math.min(1, Number(value) || 0));
    if (master) master.gain.setTargetAtTime(volume * 0.28, context.currentTime, 0.015);
  }
  async function play(notes, gap = 0.25) {
    stop();
    const ticket = generation;
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) throw new Error('当前浏览器不支持音频播放，请使用新版 Safari、Chrome 或 Edge。');
    if (!context || context.state === 'closed') {
      context = new Audio(); master = context.createGain();
      master.gain.value = volume * 0.28; master.connect(context.destination);
    }
    if (context.state !== 'running') await context.resume();
    if (ticket !== generation) return false;
    if (context.state !== 'running') throw new Error('声音未能启动，请再点击一次播放，并检查设备音量。');
    const duration = 0.65;
    notes.forEach((midi, index) => {
      const start = context.currentTime + 0.05 + index * (duration + gap);
      const oscillator = context.createOscillator(), envelope = context.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency(midi);
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(1, start + 0.025);
      envelope.gain.setValueAtTime(0.8, start + duration - 0.12);
      envelope.gain.linearRampToValueAtTime(0, start + duration);
      oscillator.connect(envelope).connect(master);
      const voice = { oscillator, envelope }; voices.add(voice);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); voices.delete(voice); };
      oscillator.start(start); oscillator.stop(start + duration + 0.02);
    });
    return new Promise(resolve => {
      complete = resolve;
      timer = setTimeout(() => { complete = null; resolve(ticket === generation); }, (0.1 + notes.length * duration + (notes.length - 1) * gap) * 1000);
    });
  }
  return { play, stop, setVolume };
}
