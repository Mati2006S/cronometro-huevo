/**
 * Módulo de consumo de API externa.
 * Obtiene un chiste aleatorio desde una API pública.
 * Incluye manejo de errores con timeout, validación HTTP,
 * y fallback local para cuando la API no responde.
 */

/** Endpoint público de chistes aleatorios (sin autenticación) */
const API_URL = 'https://official-joke-api.appspot.com/random_joke';

/** Chistes locales de respaldo para cuando la API falla */
const FALLBACK_JOKES = [
  { setup: 'Why did the egg hide?', punchline: 'It was a little chicken!' },
  { setup: 'How do you make an egg laugh?', punchline: 'Tell it a yolk!' },
  { setup: 'What do you call an egg that crosses the road?', punchline: 'A hard-boiled pedestrian.' },
  { setup: 'Why did the egg go to the party?', punchline: 'It was an eggs-ellent dancer.' },
  { setup: 'What did the egg say to the boiling water?', punchline: 'It\'s getting hot in here!' },
  { setup: 'How do you fix a broken egg?', punchline: 'With an egg-plaster.' },
];

/**
 * Obtiene un chiste aleatorio desde la API pública.
 *
 * Estrategia de errores:
 * - AbortController con timeout de 5s evita peticiones colgadas
 * - Se rechazan respuestas HTTP no exitosas (4xx/5xx)
 * - Cualquier error (red, timeout, HTTP) cae al fallback local
 * - El bloque finally garantiza limpieza del timeout
 *
 * @returns {Promise<{setup: string, punchline: string, source: 'api'|'local'}>}
 */
export async function fetchRandomJoke() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(API_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return {
      setup: data.setup || '',
      punchline: data.punchline || '',
      source: 'api',
    };
  } catch {
    // Fallback local: selección aleatoria, misma estructura que la API
    const fallback = FALLBACK_JOKES[Math.floor(Math.random() * FALLBACK_JOKES.length)];
    return { ...fallback, source: 'local' };
  } finally {
    clearTimeout(timeoutId);
  }
}

/** Estados posibles de una petición de chiste */
export const JOKE_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};
