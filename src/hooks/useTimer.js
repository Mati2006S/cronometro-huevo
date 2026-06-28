/**
 * useTimer — Hook principal de lógica del temporizador.
 *
 * Gestiona:
 * - Selección de presets (3 predeterminados + presets personalizados de localStorage)
 * - Cuenta regresiva con intervalos precisos basados en Date.now()
 * - Estados visuales derivados (warning ≤60s, finished en 0)
 * - Reproducción de sonidos en eventos clave
 * - Consumo de API externa al finalizar (chiste aleatorio)
 * - CRUD de presets personalizados con persistencia en localStorage
 *
 * Flujo del temporizador:
 *   Al iniciar → guarda timestamp + tiempo inicial en refs
 *   Cada 100ms → calcula elapsed real, actualiza timeLeft
 *   ≤60s y no disparado → playWarning(), isWarning = true
 *   Llega a 0 → playAlarm(), isFinished = true, fetchRandomJoke()
 */

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { playAlarm, playWarning } from '../utils/sounds';
import { fetchRandomJoke, JOKE_STATUS } from '../utils/api';
import { getAll, create, update, remove } from '../utils/storage';

/** Presets de cocción predeterminados (siempre disponibles) */
export const EGG_PRESETS = [
  { id: 'soft', label: 'Para copa', seconds: 240, desc: '3-4 min' },
  { id: 'medium', label: 'Mollet', seconds: 390, desc: '6-7 min' },
  { id: 'hard', label: 'Duro', seconds: 540, desc: '9-10 min' },
];

/**
 * Esquema de validación para presets personalizados.
 * Usado por storage.js para garantizar integridad de datos.
 */
const PRESET_SCHEMA = {
  name: { type: 'string', required: true, minLength: 1, maxLength: 50 },
  seconds: { type: 'number', required: true, min: 60, max: 5940 },
  desc: { type: 'string', required: false, minLength: 0, maxLength: 200 },
};

const STORAGE_KEY = 'custom_presets';
const WARNING_THRESHOLD = 60;

export function useTimer() {
  const [eggType, setEggType] = useState('medium');
  const [customPresets, setCustomPresets] = useState(() => getAll(STORAGE_KEY));
  const [timeLeft, setTimeLeft] = useState(390);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isWarning, setIsWarning] = useState(false);
  const [joke, setJoke] = useState(null);
  const [jokeStatus, setJokeStatus] = useState(JOKE_STATUS.IDLE);

  // Refs para evitar closures obsoletos en el intervalo
  const intervalRef = useRef(null);
  const timeLeftAtPauseRef = useRef(390);
  const warningFiredRef = useRef(false);

  /** Combina presets predeterminados + personalizados */
  const allPresets = useMemo(
    () => [...EGG_PRESETS, ...customPresets],
    [customPresets]
  );

  const config = allPresets.find((e) => e.id === eggType) || EGG_PRESETS[1];
  const totalTime = config.seconds;

  /** Resetea el flag de advertencia y el estado visual */
  const resetWarning = useCallback(() => {
    warningFiredRef.current = false;
    setIsWarning(false);
  }, []);

  /**
   * Efecto del temporizador.
   * Se activa/desactiva según isRunning.
   * Usa Date.now() para calcular el tiempo real transcurrido,
   * independientemente de la precisión del intervalo.
   */
  useEffect(() => {
    if (!isRunning) return;

    const startTime = Date.now();
    const initialTimeLeft = timeLeftAtPauseRef.current;

    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, initialTimeLeft - elapsed);
      setTimeLeft(remaining);

      // Advertencia visual y sonora al cruzar el umbral
      if (!warningFiredRef.current && remaining <= WARNING_THRESHOLD && remaining > 0) {
        warningFiredRef.current = true;
        setIsWarning(true);
        playWarning();
      }

      // Tiempo cumplido
      if (remaining <= 0) {
        clearInterval(intervalRef.current);
        setIsRunning(false);
        setIsFinished(true);
        setIsWarning(false);
        playAlarm();
        // Disparar petición a la API
        setJokeStatus(JOKE_STATUS.LOADING);
        fetchRandomJoke().then((result) => {
          setJoke(result);
          setJokeStatus(JOKE_STATUS.SUCCESS);
        });
      }
    }, 100);

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  /** Cambia el tipo de huevo seleccionado y resetea el temporizador */
  const selectEgg = useCallback(
    (id) => {
      const egg = allPresets.find((e) => e.id === id);
      if (!egg) return;
      setEggType(id);
      setTimeLeft(egg.seconds);
      timeLeftAtPauseRef.current = egg.seconds;
      setIsRunning(false);
      setIsFinished(false);
      setJoke(null);
      setJokeStatus(JOKE_STATUS.IDLE);
      resetWarning();
    },
    [allPresets, resetWarning]
  );

  /** Inicia/pausa el temporizador. Si está en finished, lo reinicia primero. */
  const toggleTimer = useCallback(() => {
    if (isFinished) {
      const egg = allPresets.find((e) => e.id === eggType);
      if (egg) {
        setTimeLeft(egg.seconds);
        timeLeftAtPauseRef.current = egg.seconds;
      }
      setIsFinished(false);
      setJoke(null);
      setJokeStatus(JOKE_STATUS.IDLE);
      resetWarning();
    }
    setIsRunning((prev) => !prev);
  }, [isFinished, eggType, allPresets, resetWarning]);

  /** Resetea el temporizador al tiempo completo del preset actual */
  const resetTimer = useCallback(() => {
    const egg = allPresets.find((e) => e.id === eggType);
    if (egg) {
      setTimeLeft(egg.seconds);
      timeLeftAtPauseRef.current = egg.seconds;
    }
    setIsRunning(false);
    setIsFinished(false);
    setJoke(null);
    setJokeStatus(JOKE_STATUS.IDLE);
    resetWarning();
  }, [eggType, allPresets, resetWarning]);

  // — CRUD de presets personalizados —

  /** Recarga la lista de presets desde localStorage */
  const refreshPresets = useCallback(() => {
    setCustomPresets(getAll(STORAGE_KEY));
  }, []);

  /** Crea un nuevo preset personalizado */
  const createPreset = useCallback(
    (data) => {
      const newItem = create(STORAGE_KEY, data, PRESET_SCHEMA);
      refreshPresets();
      return newItem;
    },
    [refreshPresets]
  );

  /** Actualiza un preset personalizado existente */
  const updatePreset = useCallback(
    (id, data) => {
      const updated = update(STORAGE_KEY, id, data, PRESET_SCHEMA);
      refreshPresets();
      return updated;
    },
    [refreshPresets]
  );

  /**
   * Elimina un preset personalizado.
   * Si el preset eliminado era el seleccionado, cambia al preset
   * predeterminado "medium" para evitar un estado huérfano.
   */
  const deletePreset = useCallback(
    (id) => {
      remove(STORAGE_KEY, id);
      refreshPresets();
      if (eggType === id) {
        setEggType('medium');
        const egg = allPresets.find((e) => e.id === 'medium');
        if (egg) {
          setTimeLeft(egg.seconds);
          timeLeftAtPauseRef.current = egg.seconds;
        }
        setIsRunning(false);
        setIsFinished(false);
        resetWarning();
      }
    },
    [refreshPresets, eggType, allPresets, resetWarning]
  );

  return {
    eggType,
    presets: allPresets,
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
  };
}
