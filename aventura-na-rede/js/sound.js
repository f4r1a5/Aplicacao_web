/* Efeitos sonoros gerados no navegador (Web Audio), sem arquivos de áudio. */
const gameSound = (() => {
  let ctx = null;
  let muted = false;

  const getCtx = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  const tone = (c, freq, start, dur, type = "sine", vol = 0.16, slideTo) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    const t0 = c.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  };

  const SOUNDS = {
    click: (c) => tone(c, 520, 0, 0.07, "triangle", 0.12),
    start: (c) => [392, 523, 659, 784].forEach((f, i) => tone(c, f, i * 0.09, 0.16, "triangle", 0.14)),
    connect: (c) => tone(c, 660, 0, 0.18, "sine", 0.16, 990),
    correct: (c) => [523, 659, 784, 1046].forEach((f, i) => tone(c, f, i * 0.08, 0.14, "triangle", 0.15)),
    wrong: (c) => {
      tone(c, 330, 0, 0.2, "triangle", 0.14, 250);
      tone(c, 250, 0.2, 0.32, "triangle", 0.14, 160);
    },
    send: (c) => tone(c, 300, 0, 0.22, "sine", 0.1, 900),
    arrive: (c) => {
      tone(c, 880, 0, 0.09, "triangle", 0.13);
      tone(c, 1320, 0.07, 0.1, "triangle", 0.1);
    },
    assemble: (c) => [523, 659, 784, 1046, 1319].forEach((f, i) => tone(c, f, i * 0.11, 0.22, "sine", 0.15)),
    badge: (c) => [784, 988, 1175, 1568].forEach((f, i) => tone(c, f, i * 0.07, 0.18, "triangle", 0.12)),
    finishGreat: (c) => [523, 659, 784, 1046, 1319, 1568, 2093].forEach((f, i) => tone(c, f, i * 0.09, 0.3, "triangle", 0.15)),
    finishOk: (c) => [523, 659, 784, 1046].forEach((f, i) => tone(c, f, i * 0.12, 0.26, "sine", 0.15)),
    finishTry: (c) => [392, 440, 523].forEach((f, i) => tone(c, f, i * 0.16, 0.26, "sine", 0.13)),
  };

  return {
    play(name) {
      if (muted) return;
      try {
        const c = getCtx();
        if (c) SOUNDS[name](c);
      } catch (e) {
        /* o jogo continua mesmo sem som */
      }
    },
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
  };
})();
