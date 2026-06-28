/**
 * Controls — Botones de control del temporizador.
 *
 * Props:
 *   isRunning   — Indica si el temporizador está en marcha
 *   isFinished  — Indica si el temporizador llegó a 0
 *   onToggle    — Inicia/pausa el temporizador
 *   onReset     — Reinicia al tiempo completo del preset actual
 *
 * El botón primario (más grande) alterna entre icono de Play y Pausa.
 * El botón secundario es Reset con icono de flecha circular.
 */

import { playClick } from '../utils/sounds';

export default function Controls({ isRunning, isFinished, onToggle, onReset }) {
  return (
    <div className="controls">
      <button
        className="ctrl-btn primary"
        onClick={() => { playClick(); onToggle(); }}
        title={isRunning ? 'Pausar' : 'Iniciar'}
      >
        {isRunning ? (
          /* Icono de pausa: dos rectángulos verticales */
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          /* Icono de play: triángulo apuntando a la derecha */
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
      <button
        className="ctrl-btn"
        onClick={() => { playClick(); onReset(); }}
        title="Reiniciar"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
          <path d="M1 4v6h6" />
          <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
        </svg>
      </button>
    </div>
  );
}
