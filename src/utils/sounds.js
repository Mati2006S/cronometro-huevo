/**
 * Módulo de sonidos sintetizados con Web Audio API.
 * No requiere archivos de audio externos — genera tonos en tiempo real.
 *
 * Estrategia:
 * - AudioContext lazy: se crea en la primera interacción del usuario
 * - Auto-resume: si el contexto está suspendido (política de autoplay),
 *   se reanuda automáticamente al reproducir
 * - Cada función exportada representa un evento sonoro distinto
 */

/** Contexto de audio compartido (singleton) */
let ctx = null;

/**
 * Obtiene o crea el AudioContext compartido.
 * Reanuda el contexto si está suspendido por política de autoplay.
 * @returns {AudioContext}
 */
function getCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

/**
 * Reproduce un tono simple con forma de onda y duración definidos.
 * @param {number} freq - Frecuencia en Hz
 * @param {number} duration - Duración en segundos
 * @param {OscillatorType} type - Forma de onda (sine, triangle, square, sawtooth)
 * @param {number} gain - Volumen inicial (0-1), decae exponencialmente a 0
 */
function playTone(freq, duration, type = 'sine', gain = 0.15) {
  const ac = getCtx();
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + duration);
}

/** Click de botón: tono corto y suave (800 Hz, 60ms) */
export function playClick() {
  playTone(800, 0.06, 'sine', 0.06);
}

/**
 * Alarma de advertencia (≤60s restantes).
 * Dos notas ascendentes: Do (523 Hz) → Mi (659 Hz).
 * Cada nota dura 120ms con 150ms de separación.
 */
export function playWarning() {
  const ac = getCtx();
  const now = ac.currentTime;
  [523.25, 659.25].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.15);
    amp.gain.setValueAtTime(0.1, now + i * 0.15);
    amp.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.12);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(now + i * 0.15);
    osc.stop(now + i * 0.15 + 0.12);
  });
}

/**
 * Alarma de tiempo cumplido.
 * Arpegio ascendente: Do-Mi-Sol-Do (523, 659, 784, 1047 Hz).
 * Notas en triangle wave para un tono más cálido.
 * Cada nota dura 350ms con 200ms de separación.
 */
export function playAlarm() {
  const ac = getCtx();
  const now = ac.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((freq, i) => {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.2);
    amp.gain.setValueAtTime(0.12, now + i * 0.2);
    amp.gain.exponentialRampToValueAtTime(0.001, now + i * 0.2 + 0.35);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(now + i * 0.2);
    osc.stop(now + i * 0.2 + 0.35);
  });
}

/** Sonido de selección de tipo de huevo: tono agudo y breve (1200 Hz, 40ms) */
export function playSelect() {
  playTone(1200, 0.04, 'sine', 0.04);
}
