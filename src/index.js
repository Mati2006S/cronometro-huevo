/**
 * index.js — Punto de montaje de React.
 *
 * Inyecta la aplicación en el elemento #root del DOM.
 * StrictMode activa advertencias de desarrollo para detectar
 * efectos secundarios y lifecycle methods deprecados.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
