/**
 * Módulo de persistencia con Local Storage.
 * Proporciona operaciones CRUD protegidas con validación de esquema,
 * sanitización de strings y manejo seguro de errores de parseo.
 *
 * Todas las claves usan el prefijo "egg_timer_" para evitar colisiones.
 * Los datos corruptos en localStorage devuelven arrays vacíos en lugar
 * de romper la aplicación.
 */

const STORAGE_PREFIX = 'egg_timer_';

/** Validadores de tipo con límites configurables */
const validators = {
  string: (v, min = 1, max = 200) =>
    typeof v === 'string' && v.trim().length >= min && v.trim().length <= max,
  number: (v, min = 0, max = 9999) =>
    typeof v === 'number' && !Number.isNaN(v) && v >= min && v <= max,
};

/**
 * Valida un objeto contra un esquema de campos.
 * @param {Object} item - Objeto a validar
 * @param {Object} schema - { campo: { type, required, minLength, maxLength, min, max } }
 * @returns {string[]} Lista de errores (vacía si es válido)
 */
function validateSchema(item, schema) {
  const errors = [];
  for (const [field, rules] of Object.entries(schema)) {
    if (rules.required && (item[field] === undefined || item[field] === null)) {
      errors.push(`${field} es requerido`);
      continue;
    }
    if (item[field] === undefined || item[field] === null) continue;
    if (rules.type === 'string') {
      const min = rules.minLength || 1;
      const max = rules.maxLength || 200;
      if (!validators.string(item[field], min, max)) {
        errors.push(`${field} debe tener entre ${min} y ${max} caracteres`);
      }
    }
    if (rules.type === 'number') {
      const min = rules.min || 0;
      const max = rules.max || 9999;
      if (!validators.number(item[field], min, max)) {
        errors.push(`${field} debe estar entre ${min} y ${max}`);
      }
    }
  }
  return errors;
}

/**
 * Obtiene todos los items de una colección en localStorage.
 * @param {string} key - Nombre de la colección (sin prefijo)
 * @returns {Array} Lista de items o array vacío si no existe o está corrupto
 */
export function getAll(key) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // JSON corrupto o error de lectura: no interrumpir la app
    return [];
  }
}

/**
 * Busca un item por su ID en una colección.
 * @param {string} key - Nombre de la colección
 * @param {string} id - UUID del item
 * @returns {Object|null} Item encontrado o null
 */
export function getById(key, id) {
  const items = getAll(key);
  return items.find((item) => item.id === id) || null;
}

/**
 * Genera un ID único. Usa crypto.randomUUID() con fallback a timestamp+random.
 * @returns {string} ID único
 */
function generateId() {
  try {
    return crypto.randomUUID();
  } catch {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
}

/**
 * Crea un nuevo item en la colección.
 * El item se valida contra el esquema, se sanitizan los strings,
 * se le asigna id único y timestamps.
 *
 * @param {string} key - Nombre de la colección
 * @param {Object} item - Datos del nuevo item
 * @param {Object} schema - Esquema de validación (requerido)
 * @returns {Object} Item creado con id, createdAt, updatedAt
 * @throws {Error} Si la validación falla o no se puede escribir
 */
export function create(key, item, schema) {
  if (!schema) throw new Error('Se requiere esquema de validación');
  const errors = validateSchema(item, schema);
  if (errors.length > 0) throw new Error(errors.join('; '));

  const items = getAll(key);

  // Sanitizar strings: eliminar etiquetas HTML para prevenir XSS
  const sanitized = { ...item };
  for (const [field, rules] of Object.entries(schema)) {
    if (rules.type === 'string' && typeof sanitized[field] === 'string') {
      sanitized[field] = sanitized[field].replace(/<[^>]*>/g, '').trim();
    }
  }

  const newItem = {
    ...sanitized,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  items.push(newItem);

  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(items));
  } catch {
    // Cuota de localStorage excedida
    throw new Error('No se pudo guardar en almacenamiento local');
  }
  return newItem;
}

/**
 * Actualiza un item existente en la colección.
 * Hace merge de los campos nuevos con los existentes.
 * Vuelve a validar el item completo contra el esquema.
 *
 * @param {string} key - Nombre de la colección
 * @param {string} id - UUID del item a actualizar
 * @param {Object} updates - Campos a actualizar
 * @param {Object} schema - Esquema de validación (opcional)
 * @returns {Object} Item actualizado
 * @throws {Error} Si el item no existe, la validación falla o no se puede escribir
 */
export function update(key, id, updates, schema) {
  const items = getAll(key);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) throw new Error(`Elemento con id "${id}" no encontrado`);

  const merged = { ...items[index], ...updates, updatedAt: new Date().toISOString() };

  if (schema) {
    const errors = validateSchema(merged, schema);
    if (errors.length > 0) throw new Error(errors.join('; '));
  }

  // Sanitizar strings antes de guardar
  for (const [field, rules] of Object.entries(schema || {})) {
    if (rules.type === 'string' && typeof merged[field] === 'string') {
      merged[field] = merged[field].replace(/<[^>]*>/g, '').trim();
    }
  }

  items[index] = merged;
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(items));
  } catch {
    throw new Error('No se pudo guardar en almacenamiento local');
  }
  return merged;
}

/**
 * Elimina un item de la colección por su ID.
 * @param {string} key - Nombre de la colección
 * @param {string} id - UUID del item a eliminar
 * @returns {boolean} true si se eliminó, false si no existía
 */
export function remove(key, id) {
  const items = getAll(key);
  const filtered = items.filter((item) => item.id !== id);
  if (filtered.length === items.length) return false;
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(filtered));
  return true;
}
