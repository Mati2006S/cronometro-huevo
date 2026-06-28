# Análisis y justificación de implementaciones (asistido por IA)

## 1. Identificación de elementos React

### Componentes

| Componente | Props | Estado interno | Responsabilidad |
|---|---|---|---|
| `App` | — | — | Punto de entrada. Renderiza `<EggTimer />` |
| `EggTimer` | — | — | Orquestador. Consume `useTimer()` y distribuye props a hijos. Renderiza drag-bar y window controls |
| `EggSelector` | `presets`, `selected`, `onSelect` | — | Muestra botones de selección de tipo de huevo. Cada preset tiene id, label, desc, seconds |
| `TimerDisplay` | `timeLeft`, `totalTime`, `isFinished`, `isWarning`, `joke` | — | Círculo SVG de progreso. Formatea tiempo y muestra "¡Listo!" + chiste al terminar |
| `Controls` | `isRunning`, `isFinished`, `onToggle`, `onReset` | — | Botones Play/Pause (primario) y Reset |
| `PresetManager` | `presets`, `onCreate`, `onUpdate`, `onDelete`, `onClose`, `open` | `form`, `editingId`, `error` | Modal CRUD para presets personalizados |
| `ErrorBoundary` | `children` | `hasError` | Captura errores no controlados y muestra UI de fallback |

### Árbol de componentes

```
<App>
  <ErrorBoundary>
    <EggTimer>
      <EggSelector presets selected onSelect />
      <TimerDisplay timeLeft totalTime isFinished isWarning joke />
      <Controls isRunning isFinished onToggle onReset />
      <PresetManager presets onCreate onUpdate onDelete onClose open />
    </EggTimer>
  </ErrorBoundary>
</App>
```

### Estado global (hook `useTimer`)

| Variable | Tipo | Propósito |
|---|---|---|
| `eggType` | `string` | ID del preset seleccionado |
| `customPresets` | `array` | Presets guardados en localStorage |
| `timeLeft` | `number` | Segundos restantes |
| `totalTime` | `number` | Segundos totales del preset actual |
| `isRunning` | `boolean` | ¿El temporizador corre? |
| `isFinished` | `boolean` | ¿Tiempo llegó a 0? |
| `isWarning` | `boolean` | ¿Faltan ≤60s? |
| `joke` | `object\|null` | Chiste obtenido de la API (null = idle) |
| `jokeStatus` | `'idle'\|'loading'\|'success'\|'error'` | Estado de la petición API |

### Sugerencias de IA aplicadas

1. **Separación de responsabilidades**: El hook `useTimer` encapsula toda la lógica de estado. Los componentes son puramente presentacionales (reciben props, renderizan UI). Esto facilita testing y reutilización.

2. **useCallback en funciones del hook**: `selectEgg`, `toggleTimer`, `resetTimer` están envueltas en `useCallback` para evitar renders innecesarios de componentes hijos.

3. **useRef para intervalos**: `intervalRef` y `timeLeftAtPauseRef` evitan closures obsoletos y previenen fugas de memoria al limpiar el intervalo en el cleanup de `useEffect`.

4. **Estados visuales derivados**: `isWarning` e `isFinished` se derivan del tiempo restante, no se almacenan como estado duplicado. Esto elimina inconsistencias.

---

## 2. Buenas prácticas de desarrollo seguro

### Validación de inputs (CRUD de presets)

| Campo | Regla | Sanitización |
|---|---|---|
| `name` | Requerido, 1-50 chars, solo texto | `<script>` tags eliminados con regex |
| `minutes` | Requerido, número entero 1-99 | `parseInt` + validación de rango |
| `description` | Opcional, máximo 200 chars | Etiquetas HTML eliminadas |

Implementación en `src/utils/storage.js`:
- Función `sanitizeInput(str)` que elimina `/<[^>]*>/g` de strings
- Schema validation con `validateSchema(item, schema)` que verifica tipo, longitud mín/máx, y requeridos
- `crypto.randomUUID()` para IDs (fallback a timestamp+random)

### Seguridad en almacenamiento local

- Toda clave de localStorage tiene prefijo `egg_timer_` para evitar colisiones
- `JSON.parse` envuelto en `try/catch` — datos corruptos devuelven `[]` en lugar de interrumpir la app
- Validación de tipo al leer: `if (!Array.isArray(parsed)) return []`
- Update siempre recalcula `updatedAt` para trazabilidad

### Seguridad en renderizado

- Los valores ingresados por el usuario (name, description) se sanitizan antes de guardarse
- React por defecto escapa strings en JSX (`{variable}`), previniendo XSS
- `dangerouslySetInnerHTML` **no se usa** en ningún componente

### Error Boundary

- `ErrorBoundary` captura errores en cualquier componente hijo
- Muestra UI de fallback con botón de recarga
- Previene que un error en un componente rompa toda la aplicación

---

## 3. CRUD completo con Local Storage

### Operaciones

| Operación | Función | Validación | Retorno |
|---|---|---|---|
| Create | `create(key, item, schema)` | Schema + sanitización | `newItem` con id y timestamps |
| Read all | `getAll(key)` | Array check + try/catch | `Array` (nunca null) |
| Read one | `getById(key, id)` | — | `item \| null` |
| Update | `update(key, id, updates, schema)` | Existencia + schema | `updatedItem` |
| Delete | `remove(key, id)` | Existencia | `boolean` |

### Integridad de datos

- Schema obligatorio para `create` (validación estricta)
- IDs únicos generados con `crypto.randomUUID()`
- `createdAt` / `updatedAt` en ISO 8601 para auditoría
- Fallo silencioso en lectura corrupta (no bloquea la app)

### Flujo CRUD en la UI

1. Usuario abre modal "Gestionar presets" desde EggSelector
2. Formulario con validación inline (errores visibles por campo)
3. Lista de presets actuales con botones Editar / Eliminar
4. Confirmación visual de cada operación
5. Presets personalizados aparecen junto a los 3 predeterminados

---

## 4. Consumo de API con Fetch

### Endpoint

`GET https://official-joke-api.appspot.com/random_joke`

### Comportamiento

| Estado | UI | Descripción |
|---|---|---|
| `idle` | — | No se ha disparado la petición |
| `loading` | "Cargando chiste..." + spinner | Timer acaba de terminar |
| `success` | Chiste (setup + punchline) | Se muestra debajo de "¡Listo!" |
| `error` | Chiste local aleatorio | API no disponible, fallback local |

### Manejo de errores

```javascript
async function fetchRandomJoke() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(API_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return { setup: data.setup, punchline: data.punchline, source: 'api' };
  } catch (err) {
    // Fallback a chiste local si hay error de red, timeout, o HTTP
    const fallback = FALLBACK_JOKES[Math.floor(Math.random() * FALLBACK_JOKES.length)];
    return { ...fallback, source: 'local' };
  } finally {
    clearTimeout(timeoutId);
  }
}
```

### Características de seguridad/robustez

- **AbortController** con timeout de 5s — evita peticiones colgadas
- **Validación de HTTP status** — `response.ok` rechaza 4xx/5xx
- **Fallback local** — 6 chistes de cocina precargados para cuando la API no responde
- **finally** — garantiza limpieza del timeout incluso si hay error
- **Feedback al usuario** — estado loading visible mientras se resuelve

### Integración con el temporizador

```
Timer llega a 0
  → setIsFinished(true)
  → setJokeStatus('loading')
  → fetchRandomJoke()
  → setJoke(data), setJokeStatus('success')
  → TimerDisplay muestra joke debajo de "¡Listo!"
```

---

## Resumen de archivos creados/modificados

| Archivo | Cambio |
|---|---|
| `PROMPTS.md` | + Este documento |
| `src/utils/storage.js` | + Módulo CRUD con validación y sanitización |
| `src/utils/api.js` | + Módulo Fetch con manejo de errores y fallback |
| `src/components/ErrorBoundary.js` | + Error Boundary |
| `src/components/PresetManager.js` | + Modal CRUD para presets personalizados |
| `src/hooks/useTimer.js` | ~ Refactor: integración de presets, CRUD, joke API |
| `src/components/EggSelector.js` | ~ Refactor: props dinámicas, botón "Gestionar" |
| `src/components/TimerDisplay.js` | ~ Refactor: muestra chiste al finalizar |
| `src/components/EggTimer.js` | ~ Refactor: integración de PresetManager y joke |
| `src/App.js` | ~ Envuelto en ErrorBoundary |
| `src/App.css` | ~ Nuevos estilos para modal, fallback, spinner, joke |
