// "Happy Birthday to You", played by the page itself: a soft music box and bells over a warm pad, with a little echo and a hall
// reverb – so no sound file is needed. (The melody of "Happy Birthday" is public domain.)
//   BirthdaySong.prime()          call from a tap / click / key press: opens the audio engine (phones only allow sound after a tap)
//   BirthdaySong.play(opts)       → { stop(), setAudio(on) }
//                                 opts: { name: 'Helen', silent: false, volume: .9, onLine(i), onWord(i, j), onOut(), onEnd() }
//   BirthdaySong.lyrics(name)     → the four lines as [{ text, t }] words with their start times in seconds
//   BirthdaySong.puff()           the little breath of air that blows the candle out
//   BirthdaySong.OUT / .END       seconds after the start: the candle should go out / the song has rung out
(function () {
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
  const SPB = 0.74;                                                  // seconds per beat (about 81 bpm): unhurried, like a lullaby
  const T = b => b * SPB + (b > 18 ? Math.pow(b - 18, 1.6) * 0.03 : 0);   // a gentle slowing down over the last line
  // the tune in F major: [midi note, start beat, length in beats] – 25 notes, 3/4 time, one beat of lead-in
  const MELODY = [
    [72, 0, .75], [72, .75, .25], [74, 1, 1], [72, 2, 1], [77, 3, 1], [76, 4, 2],
    [72, 6, .75], [72, 6.75, .25], [74, 7, 1], [72, 8, 1], [79, 9, 1], [77, 10, 2],
    [72, 12, .75], [72, 12.75, .25], [84, 13, 1], [81, 14, 1], [77, 15, 1], [76, 16, 1], [74, 17, 1],
    [82, 18, .75], [82, 18.75, .25], [81, 19, 1], [77, 20, 1], [79, 21, 1], [77, 22, 3]
  ];
  // the words: [text, first note, last note] (null = her name)
  const WORDS = [
    [['Happy', 0, 1], ['birthday', 2, 3], ['to', 4, 4], ['you', 5, 5]],
    [['Happy', 6, 7], ['birthday', 8, 9], ['to', 10, 10], ['you', 11, 11]],
    [['Happy', 12, 13], ['birthday', 14, 15], ['dear', 16, 16], [null, 17, 18]],
    [['Happy', 19, 20], ['birthday', 21, 22], ['to', 23, 23], ['you', 24, 24]]
  ];
  // chords: [from beat, to beat, name]
  const CH = [[0, 1, 'C7'], [1, 4, 'F'], [4, 7, 'C7'], [7, 12, 'F'], [12, 15, 'F7'], [15, 19, 'Bb'], [19, 21, 'F'], [21, 22, 'C7'], [22, 25, 'F']];
  const V = {
    F: { bass: 41, pad: [57, 60, 65], pluck: [60, 65, 69] },
    C7: { bass: 48, pad: [55, 58, 64], pluck: [58, 64, 67] },
    F7: { bass: 41, pad: [57, 60, 63], pluck: [60, 63, 69] },
    Bb: { bass: 46, pad: [58, 62, 65], pluck: [62, 65, 70] }
  };
  const chordAt = b => V[(CH.find(([a, z]) => b >= a && b < z) || CH[CH.length - 1])[2]];
  const OUT = T(25) + 0.9, END = OUT + 2.4;
  const VOL = 1.6;                                                   // (the tune is gentle: this brings it up to about the loudness of her own songs)

  let C = null;                                                      // the shared audio engine (opened by a tap)
  function ensure() {
    if (!C) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { C = new AC(); } catch (e) { return null; } }
    return C;
  }
  function prime() {
    const c = ensure(); if (!c) return;
    if (c.state !== 'running') c.resume().catch(() => {});
    try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) {}   // (the iPhone's "unlock")
  }

  // one plucked / struck note: sine partials [multiplier, amount] with a quick attack and an exponential fade
  function tone(c, dest, f, t, v, dec, parts) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + dec);
    for (const [m, a] of parts) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'sine'; o.frequency.value = f * m; og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + dec + 0.05);
    }
    g.connect(dest);
  }
  // a soft held chord
  function pad(c, dest, notes, t, dur, v) {
    const g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.3); g.gain.setValueAtTime(v, t + Math.max(0.31, dur - 0.1)); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.8);
    for (const n of notes) for (const det of [-5, 5]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = NOTE(n); o.detune.value = det; o.connect(g); o.start(t); o.stop(t + dur + 0.9); }
    g.connect(lp); lp.connect(dest);
  }
  // the room: everything goes to a bus that feeds a soft echo and a generated hall reverb, then a gentle limiter
  function chain(c, dest, volume) {
    const out = c.createGain(); out.gain.setValueAtTime(0.0001, c.currentTime); out.gain.linearRampToValueAtTime(volume, c.currentTime + 0.08);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    out.connect(comp); comp.connect(dest);
    const bus = c.createGain(); bus.connect(out);
    const dl = c.createDelay(1), fb = c.createGain(), dg = c.createGain(); dl.delayTime.value = 0.37; fb.gain.value = 0.28; dg.gain.value = 0.22;
    bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dg); dg.connect(out);
    const len = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    const cv = c.createConvolver(), vg = c.createGain(); cv.buffer = ir; vg.gain.value = 0.42;
    bus.connect(cv); dg.connect(cv); cv.connect(vg); vg.connect(out);
    return { bus, out, volume };
  }
  // schedules the whole song on a bus, t0 = when beat 0 sounds
  function build(c, bus, t0) {
    const at = b => t0 + T(b);
    for (const [m, b, d] of MELODY) {                                // the tune: a music box with a soft bell an octave above
      const t = at(b), len = T(b + d) - T(b), f = NOTE(m), dec = Math.min(3.2, 0.9 + len * 0.9);
      tone(c, bus, f, t, 0.2, dec, [[1, 1], [2, 0.34], [3, 0.12], [4.01, 0.05]]);
      tone(c, bus, f * 2, t + 0.004, 0.055, dec * 1.2, [[1, 1], [2.76, 0.3], [5.4, 0.1]]);
    }
    for (const [a, z, name] of CH) pad(c, bus, V[name].pad, at(a), T(z) - T(a) + (z >= 25 ? 2.4 : 0), 0.011);   // a warm pad under every chord
    for (let s = 1; s <= 22; s += 3) {                               // a bass note on the first beat of each bar, two soft plucks on the next two
      tone(c, bus, NOTE(chordAt(s).bass), at(s), 0.16, 1.5, [[1, 1], [2, 0.22]]);
      for (const n of [chordAt(s + 1).pluck[0], chordAt(s + 1).pluck[1]]) tone(c, bus, NOTE(n), at(s + 1) + 0.004, 0.05, 1.1, [[1, 1], [2, 0.3], [3, 0.1]]);
      for (const n of [chordAt(s + 2).pluck[1], chordAt(s + 2).pluck[2]]) tone(c, bus, NOTE(n), at(s + 2) + 0.004, 0.05, 1.1, [[1, 1], [2, 0.3], [3, 0.1]]);
    }
    [89, 93, 96, 101].forEach((n, i) => tone(c, bus, NOTE(n), at(22) + 0.5 + i * 0.16, 0.03, 2.2, [[1, 1], [2.76, 0.25], [5.4, 0.08]]));   // a little twinkle
  }

  function lyrics(name) {
    const nm = name || 'Helen';
    return WORDS.map(line => line.map(([w, a]) => ({ text: w === null ? nm : w, t: T(MELODY[a][1]) })));
  }

  function play(o = {}) {
    const L = lyrics(o.name), vol = o.volume ?? VOL, fn = k => (typeof o[k] === 'function' ? o[k] : () => {});
    const cues = [];
    L.forEach((line, li) => line.forEach((w, wi) => cues.push([w.t, () => { if (wi === 0) fn('onLine')(li); fn('onWord')(li, wi); }])));
    cues.push([OUT, () => fn('onOut')()], [END, () => finish()]);
    cues.sort((a, b) => a[0] - b[0]);
    let audio = null, t0 = 0, p0 = 0, tm = 0, fired = 0, done = false, started = false;
    const now = () => (audio ? audio.c.currentTime - t0 : (performance.now() - p0) / 1000);
    const tick = () => { const t = now(); while (fired < cues.length && cues[fired][0] <= t) cues[fired++][1](); };
    function finish() { if (done) return; done = true; clearInterval(tm); fn('onEnd')(); }
    function begin(c) {
      if (done || started) return; started = true;
      if (c && c.state === 'running') { const ch = chain(c, c.destination, vol); t0 = c.currentTime + 0.12; build(c, ch.bus, t0); audio = { c, ch }; }
      else p0 = performance.now() + 120;                             // no sound possible (muted, blocked or unsupported): the words and the candle still follow the same clock
      tm = setInterval(tick, 40);
    }
    const c = o.silent ? null : ensure();
    if (c && c.state !== 'running') { let late = 0; const go = () => { clearTimeout(late); begin(c); }; c.resume().then(go, go); late = setTimeout(go, 400); }
    else begin(c);
    return {
      stop() { done = true; clearInterval(tm); if (audio) { const { c: cx, ch } = audio; ch.out.gain.cancelScheduledValues(cx.currentTime); ch.out.gain.setTargetAtTime(0.0001, cx.currentTime, 0.08); setTimeout(() => { try { ch.out.disconnect(); } catch (e) {} }, 600); audio = null; } },
      setAudio(on) { if (audio) { const { c: cx, ch } = audio; ch.out.gain.cancelScheduledValues(cx.currentTime); ch.out.gain.setTargetAtTime(on ? ch.volume : 0.0001, cx.currentTime, 0.08); } }
    };
  }

  // the breath that blows the candle out
  function puff() {
    const c = C; if (!c || c.state !== 'running') return;
    const t = c.currentTime, s = c.createBufferSource(), b = c.createBuffer(1, Math.floor(c.sampleRate * 0.6), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(450, t + 0.45);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + 0.6);
  }

  window.BirthdaySong = { prime, play, puff, lyrics, OUT, END, T, MELODY, NOTE, _render: (c, dest, t0 = 0.05, volume = VOL) => { const ch = chain(c, dest, volume); build(c, ch.bus, t0); return { t0 }; } };
})();
