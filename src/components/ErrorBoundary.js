/**
 * ErrorBoundary — Componente de clase que captura errores de React
 * en el árbol de componentes hijos y muestra una UI de fallback.
 *
 * Previene que un error no controlado en un componente hijo
 * deje toda la aplicación en blanco.
 *
 * Ubicación: envuelve a <EggTimer> en App.js para proteger
 * toda la interfaz del temporizador.
 */

import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  /** React llama a este método cuando un hijo lanza una excepción */
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #f8bbd0 0%, #e1bee7 50%, #d1c4e9 100%)',
            borderRadius: 20,
            padding: 24,
            fontFamily: "'Varela Round', sans-serif",
            color: 'white',
            textAlign: 'center',
            gap: 12,
          }}
        >
          <span style={{ fontSize: 40 }} role="img" aria-label="error">⚠️</span>
          <p style={{ fontSize: 14, opacity: 0.9 }}>Algo salió mal</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              border: 'none',
              background: '#ff4081',
              color: 'white',
              padding: '8px 20px',
              borderRadius: 20,
              cursor: 'pointer',
              fontFamily: "'Varela Round', sans-serif",
              fontSize: 13,
            }}
          >
            Reintentar
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
