/**
 * PresetManager — Modal de gestión de presets personalizados (CRUD).
 *
 * Permite crear, editar y eliminar presets de cocción que se guardan
 * en localStorage y aparecen junto a los 3 presets predeterminados.
 *
 * Props:
 *   presets   — Array de presets personalizados actuales
 *   onCreate  — (data) => void, crea un nuevo preset
 *   onUpdate  — (id, data) => void, actualiza un preset existente
 *   onDelete  — (id) => void, elimina un preset
 *   onClose   — () => void, cierra el modal
 *   open      — boolean, controla visibilidad del modal
 *
 * Estado local:
 *   form       — { name, minutes, description }, campos del formulario
 *   editingId  — ID del preset en edición (null = modo creación)
 *   error      — Mensaje de error de validación visible
 */

import { useState } from 'react';
import { playClick } from '../utils/sounds';

const emptyForm = { name: '', minutes: '', description: '' };

const MIN_NAME = 1;
const MAX_NAME = 50;
const MIN_MINUTES = 1;
const MAX_MINUTES = 99;
const MAX_DESC = 200;

export default function PresetManager({ presets, onCreate, onUpdate, onDelete, onClose, open }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  if (!open) return null;

  /** Maneja cambios en los inputs. El campo minutes solo acepta dígitos. */
  function handleChange(e) {
    const { name, value } = e.target;
    if (name === 'minutes') {
      const sanitized = value.replace(/[^0-9]/g, '');
      setForm((prev) => ({ ...prev, [name]: sanitized }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  /** Resetea el formulario a estado inicial (modo creación) */
  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
  }

  /**
   * Valida y envía el formulario.
   * Sanitiza los strings eliminando etiquetas HTML antes de guardar.
   * Convierte minutos a segundos para el almacenamiento interno.
   */
  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Validación y sanitización del nombre
    const name = form.name.replace(/<[^>]*>/g, '').trim();
    if (!name || name.length > MAX_NAME) {
      setError(`El nombre debe tener entre ${MIN_NAME} y ${MAX_NAME} caracteres`);
      return;
    }

    // Validación de minutos
    const minutes = parseInt(form.minutes, 10);
    if (Number.isNaN(minutes) || minutes < MIN_MINUTES || minutes > MAX_MINUTES) {
      setError(`Los minutos deben ser un número entre ${MIN_MINUTES} y ${MAX_MINUTES}`);
      return;
    }

    // Sanitización de la descripción
    const desc = form.description.replace(/<[^>]*>/g, '').trim().slice(0, MAX_DESC);

    try {
      if (editingId) {
        onUpdate(editingId, { name, seconds: minutes * 60, desc });
      } else {
        onCreate({ name, seconds: minutes * 60, desc });
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  /** Carga los datos de un preset en el formulario para editar */
  function handleEdit(preset) {
    setForm({
      name: preset.name,
      minutes: String(preset.seconds / 60),
      description: preset.desc || '',
    });
    setEditingId(preset.id);
    setError('');
  }

  /** Elimina un preset y resetea el formulario si estaba en edición */
  function handleDelete(id) {
    playClick();
    onDelete(id);
    if (editingId === id) resetForm();
  }

  /** Cierra el modal y resetea el formulario */
  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={handleClose} role="dialog" aria-label="Gestión de presets">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editingId ? 'Editar preset' : 'Nuevo preset'}</h3>
          <button className="modal-close" onClick={handleClose} aria-label="Cerrar">
            <svg viewBox="0 0 12 12" width="12" height="12">
              <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form className="preset-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Nombre</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="p.ej. Huevo pasado por agua"
              maxLength={MAX_NAME}
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="minutes">Minutos</label>
            <input
              id="minutes"
              name="minutes"
              value={form.minutes}
              onChange={handleChange}
              placeholder="p.ej. 5"
              maxLength={2}
              inputMode="numeric"
            />
          </div>
          <div className="field">
            <label htmlFor="description">Descripción (opcional)</label>
            <input
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="p.ej. 4-5 min"
              maxLength={MAX_DESC}
            />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editingId ? 'Guardar cambios' : 'Agregar preset'}
            </button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        {presets.length > 0 && (
          <div className="preset-list">
            <h4>Presets personalizados</h4>
            {presets.map((p) => (
              <div key={p.id} className="preset-item">
                <div className="preset-info">
                  <strong>{p.name}</strong>
                  <span className="preset-time">{Math.floor(p.seconds / 60)} min</span>
                  {p.desc && <span className="preset-desc">{p.desc}</span>}
                </div>
                <div className="preset-actions">
                  <button className="preset-btn edit" onClick={() => handleEdit(p)} title="Editar">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button className="preset-btn delete" onClick={() => handleDelete(p.id)} title="Eliminar">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
