# Egg Timer Desktop Widget

Widget flotante para PC (Windows/macOS) que funciona como cronómetro de cocina para la cocción de huevos. Ventana compacta, frameless, siempre al frente.

## Cómo obtener el instalador

```bash
git clone https://github.com/Mati2006S/cronometro-huevo.git
cd cronometro-huevo
npm install
npm run dist-win        # Windows (.exe)
# npm run dist-mac      # macOS (.dmg)
# npm run dist-linux    # Linux (.AppImage)
```

El instalador se genera en `dist/`.

## Stack

| Capa | Tecnología |
|---|---|
| UI | React 19 + CSS |
| Desktop | Electron 42 |
| Empaquetado | electron-builder 26 |
| Sonidos | Web Audio API (sintetizados, sin archivos) |
| Imágenes | PNG / SVG importados como módulos |

## Estructura del proyecto

```
cronometro-huevo/
├── public/
│   ├── electron.js          # Main process (entry point)
│   ├── preload.js           # IPC bridge (contextBridge)
│   ├── icon.png             # App icon (tu huevo normal.png)
│   └── index.html           # HTML template
├── src/
│   ├── assets/images/       # Iconos PNG de huevos
│   ├── components/
│   │   ├── EggTimer.js      # Orquestador principal
│   │   ├── EggSelector.js   # Selector de tipo de huevo
│   │   ├── TimerDisplay.js  # Círculo de progreso SVG
│   │   └── Controls.js      # Play/Pause/Reset
│   ├── hooks/
│   │   └── useTimer.js      # Lógica del temporizador
│   ├── utils/
│   │   └── sounds.js        # Sonidos con Web Audio API
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── electron/                 # (alternativa para desarrollo)
│   ├── main.js
│   └── preload.js
└── package.json
```

## Scripts

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo React (localhost:3000) |
| `npm run build` | Compilar React a producción en `build/` |
| `npm run electron` | Abrir Electron con la app empaquetada |
| `npm run electron-dev` | Dev: React hot-reload + Electron en vivo |
| `npm run electron-build` | Build + abrir en Electron |
| `npm run dist-win` | Build + generar instalador `.exe` (NSIS) |

## Ventana

Configuración en `public/electron.js`:

| Propiedad | Valor | Efecto |
|---|---|---|
| `width/height` | 350×280 | Tamaño compacto |
| `frame` | `false` | Sin bordes de ventana |
| `transparent` | `true` | Permite border-radius real |
| `alwaysOnTop` | `true` | Siempre al frente |
| `hasShadow` | `true` | Sombra nativa del SO |

Arrastrable mediante `-webkit-app-region: drag` en la barra superior.

## Presets de cocción

| Tipo | Tiempo | Ícono |
|---|---|---|
| Para copa | 3-4 min | `huevo a la copa.png` |
| Mollet | 6-7 min | `huevo mollet (termino medio).png` |
| Duro | 9-10 min | `huevo duro cocido completo.png` |

## Sonidos (Web Audio API)

| Sonido | Disparo | Frecuencias |
|---|---|---|
| Click | Todos los botones | 800 Hz, 60ms |
| Select | Cambiar tipo de huevo | 1200 Hz, 40ms |
| Warning (≤60s) | Faltan 60s o menos | Do→Mi (523→659 Hz) |
| Alarm (0s) | Tiempo terminado | Arpegio Do-Mi-Sol-Do |

Los sonidos se sintetizan en tiempo real — no hay archivos de audio externos.

## Estados visuales

| Estado | Fondo | Anillo SVG |
|---|---|---|
| Normal | Rosa→Lila degradado | Blanco |
| Warning (≤60s) | Naranja degradado | Amarillo |
| Finished (0s) | Rosa chicle degradado | Rojo + texto pulsante |

## Empaquetado para distribución

```bash
npm run dist-win
```

Genera en `dist/` (no incluido en el repositorio):

- `Egg Timer Setup 0.1.0.exe` — Instalador NSIS (114 MB)
- `win-unpacked/Egg Timer.exe` — Versión portable (221 MB)

Configuración de empaquetado en `package.json` → `"build"`.

## Desarrollo

```bash
# Modo desarrollo (hot reload)
npm run electron-dev

# Probar build local
npm run electron-build

# Generar instalador
npm run dist-win
```

## Migración a Tauri

La UI (React) y la lógica de temporizador (`useTimer.js`, sonidos) son 100% reutilizables. Solo cambia la capa nativa:
- `public/electron.js` → `src-tauri/src/main.rs`
- `public/preload.js` → comandos Tauri con `#[tauri::command]`
- `window.electronAPI.*` → `@tauri-apps/api`
