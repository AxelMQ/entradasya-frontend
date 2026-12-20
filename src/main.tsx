import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

async function bootstrap() {
  // @mock-only: modo `npm run dev:mock`. VITE_MOCKS se reemplaza en build,
  // asi que en produccion este bloque y src/mocks/ se eliminan por completo.
  if (import.meta.env.VITE_MOCKS === 'true') {
    const { startMocks } = await import('./mocks/browser');
    await startMocks();
    const { default: DevToolbar } = await import('./mocks/DevToolbar');
    const host = document.createElement('div');
    document.body.appendChild(host);
    ReactDOM.createRoot(host).render(<DevToolbar />);
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

bootstrap();
