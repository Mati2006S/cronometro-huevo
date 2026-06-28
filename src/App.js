/**
 * App — Punto de entrada de la aplicación React.
 *
 * Renderiza el temporizador dentro de un ErrorBoundary para capturar
 * errores no controlados en cualquier componente hijo y mostrar
 * una UI de fallback en lugar de una pantalla en blanco.
 */

import ErrorBoundary from './components/ErrorBoundary';
import EggTimer from './components/EggTimer';
import './App.css';

export default function App() {
  return (
    <ErrorBoundary>
      <EggTimer />
    </ErrorBoundary>
  );
}
