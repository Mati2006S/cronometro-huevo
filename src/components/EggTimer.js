/**
 * EggTimer — Orquestador principal de la aplicación.
 *
 * Consume el hook useTimer(), distribuye el estado y los callbacks
 * a los componentes hijos, y gestiona la apertura/cierre del modal
 * de gestión de presets personalizados.
 *
 * También renderiza la barra de título con botones de ventana
 * (minimizar, cerrar) que se comunican con Electron via IPC.
 *
 * Árbol:
 *   EggTimer
 *   ├── DragBar (minimizar / cerrar)
 *   ├── EggSelector (presets combinados)
 *   ├── TimerDisplay (progreso + chiste)
 *   ├── Controls (play/pause/reset)
 *   └── PresetManager (modal CRUD)
 */

import { useState } from 'react';
import { useTimer } from '../hooks/useTimer';
import { playClick } from '../utils/sounds';
import EggSelector from './EggSelector';
import TimerDisplay from './TimerDisplay';
import Controls from './Controls';
import PresetManager from './PresetManager';

export default function EggTimer() {
  const {
    eggType,
    presets,
    customPresets,
    timeLeft,
    totalTime,
    isRunning,
    isFinished,
    isWarning,
    joke,
    jokeStatus,
    selectEgg,
    toggleTimer,
    resetTimer,
    createPreset,
    updatePreset,
    deletePreset,
  } = useTimer();

  const [showManager, setShowManager] = useState(false);

  return (
    <div className={`egg-timer ${isFinished ? 'finished' : ''} ${isWarning ? 'warning' : ''}`}>
      {/* Barra de título arrastrable + botones de ventana */}
      <div className="drag-bar">
        <button
          className="win-btn"
          onClick={() => { playClick(); window.electronAPI?.minimize(); }}
          title="Minimizar"
        >
          <svg viewBox="0 0 12 12" width="10" height="10">
            <rect x="2" y="5.5" width="8" height="1" rx="0.5" fill="currentColor" />
          </svg>
        </button>
        <button
          className="win-btn close"
          onClick={() => { playClick(); window.electronAPI?.close(); }}
          title="Cerrar"
        >
          <svg viewBox="0 0 12 12" width="10" height="10">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Selector de presets (incluye botón "Gestionar") */}
      <EggSelector
        presets={presets}
        selected={eggType}
        onSelect={selectEgg}
        onManage={() => setShowManager(true)}
      />

      {/* Círculo de progreso y tiempo */}
      <TimerDisplay
        timeLeft={timeLeft}
        totalTime={totalTime}
        isRunning={isRunning}
        isFinished={isFinished}
        isWarning={isWarning}
        joke={joke}
        jokeStatus={jokeStatus}
      />

      {/* Botones Play/Pause y Reset */}
      <Controls
        isRunning={isRunning}
        isFinished={isFinished}
        onToggle={toggleTimer}
        onReset={resetTimer}
      />

      {/* Modal CRUD de presets personalizados */}
      <PresetManager
        presets={customPresets}
        onCreate={createPreset}
        onUpdate={updatePreset}
        onDelete={deletePreset}
        onClose={() => setShowManager(false)}
        open={showManager}
      />
    </div>
  );
}
