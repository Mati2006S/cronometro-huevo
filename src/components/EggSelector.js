/**
 * EggSelector — Botonera de selección de tipo de huevo.
 *
 * Renderiza todos los presets disponibles (predeterminados + personalizados)
 * y un botón "Gestionar" que abre el modal de CRUD de presets.
 *
 * Props:
 *   presets   — Array combinado de EGG_PRESETS + customPresets
 *   selected  — ID del preset actualmente seleccionado
 *   onSelect  — (id) => void, callback al hacer clic en un preset
 *   onManage  — () => void, callback para abrir el modal de gestión
 *
 * Los presets predeterminados (soft/medium/hard) usan imágenes PNG importadas.
 * Los presets personalizados usan un icono SVG genérico.
 */

import softImg from '../assets/images/huevo a la copa.png';
import mediumImg from '../assets/images/huevo mollet (termino medio).png';
import hardImg from '../assets/images/huevo duro cocido completo.png';
import { playSelect, playClick } from '../utils/sounds';

const DEFAULT_ICONS = { soft: softImg, medium: mediumImg, hard: hardImg };

/** Icono SVG genérico para presets personalizados (sin imagen propia) */
function EggIcon() {
  return (
    <svg className="egg-icon" viewBox="0 0 32 32" fill="none">
      <path d="M16 4C11 4 7 8 7 14c0 5 3 10 9 10s9-5 9-10c0-6-4-10-9-10z" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

function isDefaultPreset(id) {
  return id === 'soft' || id === 'medium' || id === 'hard';
}

export default function EggSelector({ presets, selected, onSelect, onManage }) {
  return (
    <div className="egg-selector">
      {presets.map((egg) => (
        <button
          key={egg.id}
          className={`egg-btn ${selected === egg.id ? 'active' : ''}`}
          onClick={() => { playSelect(); onSelect(egg.id); }}
          title={`${egg.label} — ${egg.desc || ''}`}
        >
          {isDefaultPreset(egg.id) ? (
            <img className="egg-icon" src={DEFAULT_ICONS[egg.id]} alt={egg.label} draggable={false} />
          ) : (
            <EggIcon />
          )}
          <span className="egg-label">{egg.label}</span>
          {egg.desc && <span className="egg-desc">{egg.desc}</span>}
        </button>
      ))}
      <button className="egg-btn manage-btn" onClick={() => { playClick(); onManage(); }} title="Gestionar presets personalizados">
        <svg className="egg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
        <span className="egg-label">Gestionar</span>
      </button>
    </div>
  );
}
