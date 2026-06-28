/**
 * TimerDisplay — Círculo de progreso SVG y tiempo restante.
 *
 * Muestra el tiempo formateado (MM:SS) dentro de un anillo de progreso
 * animado. Cuando el temporizador finaliza, muestra "¡Listo!" junto con
 * un chiste obtenido de la API (o fallback local).
 *
 * Props:
 *   timeLeft    — Segundos restantes
 *   totalTime   — Segundos totales del preset
 *   isRunning   — Indica si el temporizador está activo
 *   isFinished  — Indica si el tiempo llegó a 0
 *   isWarning   — Indica si faltan ≤60 segundos
 *   joke        — Objeto { setup, punchline } o null
 *   jokeStatus  — Estado de la petición API (idle/loading/success/error)
 */

import { JOKE_STATUS } from '../utils/api';

/** Formatea segundos a formato MM:SS con padding */
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function TimerDisplay({ timeLeft, totalTime, isRunning, isFinished, isWarning, joke, jokeStatus }) {
  const progress = totalTime > 0 ? 1 - timeLeft / totalTime : 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  // Desplazamiento del anillo: 0 = completo, circumference = vacío
  const offset = circumference * (1 - Math.min(progress, 1));

  return (
    <div className={`timer-display ${isWarning ? 'warning' : ''} ${isFinished ? 'finished' : ''}`}>
      {/* Círculo de fondo (trazo tenue) */}
      {/* Círculo de progreso (trazo coloreado que se desplaza) */}
      <svg className="progress-ring" viewBox="0 0 120 120">
        <circle
          cx="60" cy="60" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="4"
        />
        <circle
          cx="60" cy="60" r={radius}
          fill="none"
          stroke={isFinished ? '#ff4081' : isWarning ? '#ffeb3b' : 'white'}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={isFinished ? circumference : offset}
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 0.3s ease, stroke 0.3s ease' }}
        />
      </svg>
      {/* Texto central: tiempo restante o "¡Listo!" + chiste */}
      <div className={`time-text ${isFinished ? 'done' : ''}`}>
        {isFinished ? (
          <span className="done-wrapper">
            <span>¡Listo!</span>
            {jokeStatus === JOKE_STATUS.LOADING && (
              <span className="joke-loading">Cargando chiste...</span>
            )}
            {jokeStatus === JOKE_STATUS.SUCCESS && joke && (
              <span className="joke-text">
                <span className="joke-setup">{joke.setup}</span>
                <span className="joke-punchline">{joke.punchline}</span>
              </span>
            )}
          </span>
        ) : (
          formatTime(timeLeft)
        )}
      </div>
    </div>
  );
}
