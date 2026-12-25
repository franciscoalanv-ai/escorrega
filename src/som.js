/*
 * Escorrega — som procedural
 * Uso: import { criarSom } from './som.js';
 *      const som = criarSom();
 *      await som.iniciar(); // chame a partir do primeiro toque/clique do jogador
 *      som.mundo(0, 1.2);
 */

const MELODIA = [57, 60, 62, 64, 62, 60, 55, 57]; // Lá menor, curta e recorrente
const BATIDA_BASE = 60 / 92;
// Medido: com 0.145 o pico ficava em -43 dB, inaudível em celular.
const NIVEL_MUSICA = 1.9;
// Acorde grave que muda a cada quatro notas: Lá menor, Fá, Dó, Sol.
const ACORDES = [[45, 52, 60], [41, 53, 57], [48, 55, 64], [43, 50, 59]];
const PERFIS = [
  // espaço: caixinha de música, ataque curto e pequenos harmônicos metálicos
  { wave: 'sine', filter: 6200, attack: 0.008, release: 0.72, partials: [[2.01, 0.22], [3.72, 0.075]] },
  // superfície do planeta: triângulo macio e aberto
  { wave: 'triangle', filter: 3600, attack: 0.025, release: 0.68, partials: [[2, 0.12]] },
  // mar: som abafado, como ouvido através da água
  { wave: 'sine', filter: 720, attack: 0.09, release: 0.86, partials: [[1.5, 0.08]] },
  // fazenda: viola simplificada, dente-de-serra filtrado
  { wave: 'sawtooth', filter: 1050, attack: 0.12, release: 0.74, partials: [[0.5, 0.12]] },
  // lua: tom leve, espaçoso e prolongado
  { wave: 'triangle', filter: 2500, attack: 0.055, release: 1.05, partials: [[2.01, 0.11]] },
  // bactéria: timbre arredondado com leve componente nasal
  { wave: 'sine', filter: 1450, attack: 0.035, release: 0.62, partials: [[1.51, 0.13], [2.98, 0.045]] },
  // artéria: notas acompanhadas por dois pulsos discretos
  { wave: 'triangle', filter: 900, attack: 0.012, release: 0.48, partials: [[0.5, 0.16]], heartbeat: true },
  // garrafa: vidro, fundamental limpa e harmônicos inarmônicos
  { wave: 'sine', filter: 7600, attack: 0.006, release: 1.18, partials: [[2.76, 0.17], [4.18, 0.055]] }
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const midiHz = midi => 440 * Math.pow(2, (midi - 69) / 12);

export function criarSom() {
  let ctx = null;
  let started = false;
  let enabled = true;
  let scheduler = null;
  let loopsStarted = false;
  let ending = false;

  let world = 0;
  let speed = 0;
  let curve = 0;
  let airborne = false;
  let phraseIndex = 0;
  let nextNoteAt = 0;

  let master = null;
  let musicBus = null;
  let fxBus = null;
  let worldBuses = [];
  let noiseBuffer = null;
  let frictionFilter = null;
  let airFilter = null;
  let frictionGain = null;
  let airGain = null;
  let panNode = null;
  let lastFrictionTarget = -1;
  let lastAirTarget = -1;
  let lastFilterTarget = -1;
  let lastPanTarget = 99;

  let ageTransition = {
    start: 0,
    duration: 0,
    fromTempo: 1,
    toTempo: 1,
    fromPitch: 1,
    toPitch: 1
  };

  function target(param, value, time = 0.08) {
    if (!ctx || !param) return;
    const now = ctx.currentTime;
    try {
      param.setTargetAtTime(value, now, Math.max(0.012, time));
    } catch (_) {
      try { param.value = value; } catch (_) { /* navegador sem suporte */ }
    }
  }

  function ramp(param, value, seconds) {
    if (!ctx || !param) return;
    const now = ctx.currentTime;
    try {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      if (seconds <= 0.005) param.setValueAtTime(value, now + 0.006);
      else param.linearRampToValueAtTime(value, now + seconds);
    } catch (_) {
      try { param.value = value; } catch (_) { /* navegador sem suporte */ }
    }
  }

  function ageAt(time) {
    const tr = ageTransition;
    if (tr.duration <= 0) return { tempo: tr.toTempo, pitch: tr.toPitch };
    const t = clamp((time - tr.start) / tr.duration, 0, 1);
    const eased = t * t * (3 - 2 * t);
    return {
      tempo: tr.fromTempo + (tr.toTempo - tr.fromTempo) * eased,
      pitch: tr.fromPitch + (tr.toPitch - tr.fromPitch) * eased
    };
  }

  function createImpulse(seconds = 1.45) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        const fade = Math.pow(1 - i / length, 3.1);
        data[i] = (Math.random() * 2 - 1) * fade;
      }
    }
    return buffer;
  }

  function buildAudio() {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return false;
    try {
      try {
        ctx = new Ctx({ latencyHint: 'interactive' });
      } catch (_) {
        ctx = new Ctx();
      }

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -22;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.24;
      master = ctx.createGain();
      master.gain.value = enabled ? 0.62 : 0.0001;
      master.connect(compressor);
      compressor.connect(ctx.destination);

      musicBus = ctx.createGain();
      musicBus.gain.value = NIVEL_MUSICA;
      musicBus.connect(master);
      const reverb = ctx.createConvolver();
      reverb.buffer = createImpulse();
      const reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.055;
      musicBus.connect(reverb);
      reverb.connect(reverbGain);
      reverbGain.connect(master);

      fxBus = ctx.createGain();
      fxBus.gain.value = 1.05;
      fxBus.connect(master);

      worldBuses = PERFIS.map((_, index) => {
        const bus = ctx.createGain();
        bus.gain.value = index === world ? 1 : 0;
        bus.connect(musicBus);
        return bus;
      });

      const noiseLength = Math.floor(ctx.sampleRate * 1.6);
      noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseLength; i++) noiseData[i] = Math.random() * 2 - 1;

      frictionFilter = ctx.createBiquadFilter();
      frictionFilter.type = 'lowpass';
      frictionFilter.frequency.value = 360;
      frictionFilter.Q.value = 0.65;
      airFilter = ctx.createBiquadFilter();
      airFilter.type = 'highpass';
      airFilter.frequency.value = 1250;
      airFilter.Q.value = 0.55;
      frictionGain = ctx.createGain();
      frictionGain.gain.value = 0.0001;
      airGain = ctx.createGain();
      airGain.gain.value = 0.0001;
      panNode = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : ctx.createGain();
      frictionFilter.connect(frictionGain);
      frictionGain.connect(panNode);
      airFilter.connect(airGain);
      airGain.connect(panNode);
      panNode.connect(fxBus);

      applyAgeForWorld(world, 0);
      updateMotion(true);
      return true;
    } catch (_) {
      try { if (ctx && ctx.state !== 'closed') ctx.close(); } catch (_) { /* sem ação */ }
      ctx = null;
      return false;
    }
  }

  function ensureLoops() {
    if (!ctx || loopsStarted || !noiseBuffer) return;
    try {
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;
      source.connect(frictionFilter);
      source.connect(airFilter);
      source.start();
      loopsStarted = true;
    } catch (_) {
      loopsStarted = false;
    }
  }

  function applyAgeForWorld(index, seconds) {
    const n = clamp(Math.floor(Number(index) || 0), 0, 7);
    const now = ctx ? ctx.currentTime : 0;
    const from = ageAt(now);
    const progress = n / 7;
    const toTempo = 1 + progress * 0.48; // a melodia desacelera com as décadas
    const toPitch = Math.pow(2, (-5.5 * progress) / 12); // e desce até pouco menos de seis semitons
    ageTransition = {
      start: now,
      duration: Math.max(0, Number(seconds) || 0),
      fromTempo: from.tempo,
      toTempo,
      fromPitch: from.pitch,
      toPitch
    };
  }

  function updateMotion(force = false) {
    if (!ctx || !frictionGain || !airGain) return;
    const bend = Math.abs(curve);
    const frictionLevel = airborne
      ? 0.0001
      : 0.0015 + Math.pow(speed, 1.35) * 0.055 + bend * speed * 0.014;
    const airLevel = airborne
      ? 0.002 + speed * 0.021
      : 0.0001 + speed * bend * 0.003;
    const cutoff = airborne
      ? 1000 + speed * 2700
      : 210 + speed * 1650 + bend * 1050;
    const pan = clamp(curve * 0.30, -0.32, 0.32);

    if (force || Math.abs(frictionLevel - lastFrictionTarget) > 0.002) {
      target(frictionGain.gain, enabled ? frictionLevel : 0.0001, 0.075);
      lastFrictionTarget = frictionLevel;
    }
    if (force || Math.abs(airLevel - lastAirTarget) > 0.002) {
      target(airGain.gain, enabled ? airLevel : 0.0001, 0.075);
      lastAirTarget = airLevel;
    }
    if (force || Math.abs(cutoff - lastFilterTarget) > 35) {
      target(frictionFilter.frequency, cutoff, 0.07);
      target(airFilter.frequency, airborne ? 980 + speed * 1300 : 1550, 0.11);
      lastFilterTarget = cutoff;
    }
    if (panNode && panNode.pan && (force || Math.abs(pan - lastPanTarget) > 0.025)) {
      target(panNode.pan, pan, 0.08);
      lastPanTarget = pan;
    }
  }

  function connectEnvelope(oscillator, destination, when, duration, peak, attack) {
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + Math.max(0.004, attack));
    const sustainTime = when + Math.max(attack + 0.012, duration * 0.48);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.00015, peak * 0.36), sustainTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.035);
  }

  function addNoteVoice(frequency, wave, when, duration, peak, attack, cutoff, destination, detune = 0) {
    const oscillator = ctx.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(Math.max(25, frequency), when);
    if (detune) oscillator.detune.setValueAtTime(detune, when);
    let source = oscillator;
    if (cutoff > 0) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, when);
      filter.Q.value = 0.45;
      oscillator.connect(filter);
      source = filter;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0.0001, when);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + Math.max(0.004, attack));
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.00015, peak * 0.36), when + Math.max(attack + 0.012, duration * 0.48));
      envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      source.connect(envelope);
      envelope.connect(destination);
      oscillator.start(when);
      oscillator.stop(when + duration + 0.035);
    } else {
      connectEnvelope(source, destination, when, duration, peak, attack);
    }
  }

  function playMelodyNote(index, when, accent = 1) {
    if (!ctx || !enabled || ending || !worldBuses[world]) return;
    const profile = PERFIS[world];
    const age = ageAt(when);
    const frequency = midiHz(MELODIA[index % MELODIA.length]) * age.pitch;
    const noteDuration = (0.39 + profile.release * 0.18) * age.tempo;
    const peak = 0.042 * clamp(accent, 0.65, 1.75);
    const destination = worldBuses[world];

    addNoteVoice(frequency, profile.wave, when, noteDuration, peak, profile.attack, profile.filter, destination);
    for (const [ratio, level] of profile.partials) {
      addNoteVoice(frequency * ratio, profile.wave === 'sawtooth' ? 'triangle' : 'sine', when, noteDuration * 0.78, peak * level, profile.attack * 1.25, Math.min(8200, profile.filter * 1.35), destination, ratio > 3 ? 2.5 : 0);
    }
    if (profile.heartbeat) {
      addNoteVoice(frequency * 0.52, 'sine', when, 0.105, peak * 0.48, 0.008, 680, destination);
      addNoteVoice(frequency * 0.68, 'sine', when + 0.105, 0.12, peak * 0.31, 0.009, 760, destination);
    }
  }

  let passoMusica = 0;
  function tocarAcorde(notas, when) {
    const age = ageAt(when), dur = BATIDA_BASE * age.tempo * 4.6;
    notas.forEach((n, i) => addNoteVoice(midiHz(n) * age.pitch, 'triangle', when + i * 0.05, dur, 0.017 - i * 0.003, 0.7, Math.min(900, PERFIS[world].filter), worldBuses[world], i * 3 - 3));
  }

  function scheduleMusic() {
    if (!ctx || ctx.state !== 'running' || !started) return;
    const now = ctx.currentTime;
    // Evita despejar uma fila enorme depois de aba suspensa ou PC ocupado.
    if (nextNoteAt < now - 0.35) nextNoteAt = now + 0.075;
    const horizon = now + 0.24;
    let guard = 0;
    while (nextNoteAt < horizon && guard++ < 5) {
      if (enabled && !ending) playMelodyNote(phraseIndex, nextNoteAt, 0.88);
      if (enabled && !ending && passoMusica % 4 === 0) tocarAcorde(ACORDES[(passoMusica / 4) % 4], nextNoteAt);
      passoMusica++;
      phraseIndex = (phraseIndex + 1) % MELODIA.length;
      const age = ageAt(nextNoteAt);
      nextNoteAt += BATIDA_BASE * age.tempo;
    }
  }

  function startScheduler() {
    if (scheduler !== null) return;
    nextNoteAt = ctx ? ctx.currentTime + 0.12 : 0;
    scheduler = globalThis.setInterval(scheduleMusic, 25);
  }

  function effectTone(frequency, when, duration, peak, wave = 'sine', endFrequency = null, cutoff = 0) {
    if (!ctx || !enabled) return;
    const oscillator = ctx.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(Math.max(25, frequency), when);
    if (endFrequency !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(25, endFrequency), when + duration);
    connectEnvelope(oscillator, fxBus, when, duration, peak, Math.min(0.025, duration * 0.18));
    // O filtro opcional é aplicado em sons de efeito com um segundo caminho simples.
    if (cutoff > 0) {
      // A nota principal já está ligada ao barramento; um harmônico filtrado acrescenta corpo sem aumentar muito o volume.
      addNoteVoice(frequency * 0.5, 'triangle', when, duration * 0.8, peak * 0.16, 0.012, cutoff, fxBus);
    }
  }

  function noiseBurst(when, duration, peak, filterType, fromHz, toHz) {
    if (!ctx || !enabled || !noiseBuffer) return;
    try {
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = false;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(fromHz, when);
      if (toHz) filter.frequency.exponentialRampToValueAtTime(toHz, when + duration);
      filter.Q.value = 0.55;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0.0001, when);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + 0.018);
      envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(fxBus);
      source.start(when);
      source.stop(when + duration + 0.03);
    } catch (_) { /* efeito opcional */ }
  }

  function iniciar() {
    if (!ctx && !buildAudio()) return Promise.resolve(false);
    started = true;
    ending = false;
    ensureLoops();
    startScheduler();
    ramp(master.gain, enabled ? 0.62 : 0.0001, 0.18);
    updateMotion(true);
    if (ctx.state === 'suspended') {
      return ctx.resume().then(() => {
        nextNoteAt = ctx.currentTime + 0.10;
        return true;
      }).catch(() => false);
    }
    nextNoteAt = ctx.currentTime + 0.10;
    return Promise.resolve(true);
  }

  function ligar(bool) {
    enabled = Boolean(bool);
    if (!ctx) return enabled;
    ramp(master.gain, enabled ? 0.62 : 0.0001, 0.16);
    if (enabled && ctx.state === 'suspended' && started) {
      ctx.resume().then(() => { nextNoteAt = ctx.currentTime + 0.10; }).catch(() => {});
    }
    updateMotion(true);
    return enabled;
  }

  // n = timbre; fundura (0 a 7) deixa a melodia mais lenta e grave conforme se entra na fase
  function mundo(n, segundos = 1, fundura = n) {
    const next = clamp(Math.floor(Number(n) || 0), 0, 7);
    const duration = clamp(Number(segundos) || 0, 0, 12);
    applyAgeForWorld(fundura, duration);
    if (ctx && worldBuses.length) {
      const now = ctx.currentTime;
      for (let i = 0; i < worldBuses.length; i++) ramp(worldBuses[i].gain, i === next ? 1 : 0, duration);
    }
    world = next;
  }

  function velocidade(value) {
    speed = clamp(Number(value) || 0, 0, 1);
    updateMotion();
  }

  function curva(value) {
    curve = clamp(Number(value) || 0, -1, 1);
    updateMotion();
  }

  function noAr(value) {
    airborne = Boolean(value);
    updateMotion(true);
  }

  function moeda(combo = 1) {
    if (!ctx || !enabled || ending) return;
    const index = phraseIndex;
    phraseIndex = (phraseIndex + 1) % MELODIA.length;
    playMelodyNote(index, ctx.currentTime + 0.025, 1.22 + clamp(Number(combo) || 1, 1, 8) * 0.055);
    if (combo >= 4) {
      effectTone(midiHz(MELODIA[index]) * 2, ctx.currentTime + 0.035, 0.22, 0.012, 'sine');
    }
  }

  function batida() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime + 0.012;
    effectTone(112, now, 0.26, 0.095, 'sine', 43, 520);
    effectTone(188, now + 0.012, 0.13, 0.035, 'triangle', 83, 900);
    noiseBurst(now, 0.19, 0.035, 'lowpass', 820, 150);
  }

  function salto() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime + 0.012;
    effectTone(185, now, 0.36, 0.025, 'sine', 510, 1900);
    noiseBurst(now, 0.38, 0.018, 'bandpass', 520, 3100);
  }

  function pouso(forca = 0.5) {
    if (!ctx || !enabled) return;
    const strength = clamp(Number(forca) || 0, 0, 1);
    const now = ctx.currentTime + 0.012;
    effectTone(88 + strength * 28, now, 0.30, 0.035 + strength * 0.055, 'sine', 42, 640);
    noiseBurst(now, 0.18 + strength * 0.08, 0.012 + strength * 0.025, 'lowpass', 1200, 190);
  }

  function fim() {
    if (!ctx || !enabled) return;
    ending = true;
    const now = ctx.currentTime + 0.04;
    effectTone(220, now, 0.82, 0.045, 'sine', 165, 1200);
    effectTone(196, now + 0.20, 0.95, 0.035, 'triangle', 146, 900);
    effectTone(164.81, now + 0.43, 1.25, 0.031, 'sine', 110, 720);
    ramp(musicBus.gain, NIVEL_MUSICA * 0.14, 1.25);
  }

  function chegada() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime + 0.03;
    [57, 60, 64, 69, 72, 76].forEach((n, i) => effectTone(midiHz(n + 12), now + i * 0.11, 0.9, 0.05, 'triangle'));
  }

  function compra() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime + 0.02;
    [76, 81, 88].forEach((n, i) => effectTone(midiHz(n), now + i * 0.07, 0.4, 0.05, 'sine'));
  }

  function volta() {
    ending = false;
    phraseIndex = 0;
    passoMusica = 0;
    mundo(0, 0.9);
    if (ctx) {
      nextNoteAt = ctx.currentTime + 0.20;
      ramp(musicBus.gain, NIVEL_MUSICA, 0.85);
      if (enabled) {
        const now = ctx.currentTime + 0.035;
        effectTone(220, now, 0.35, 0.025, 'sine', 277, 1800);
        effectTone(277, now + 0.15, 0.48, 0.025, 'triangle', 329.63, 2300);
      }
    }
    speed = 0;
    curve = 0;
    airborne = false;
    updateMotion(true);
  }

  return Object.freeze({
    iniciar,
    ligar,
    mundo,
    velocidade,
    curva,
    noAr,
    moeda,
    batida,
    salto,
    pouso,
    fim,
    chegada,
    compra,
    volta
  });
}
