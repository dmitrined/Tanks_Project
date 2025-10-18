import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { TankProvider } from './context/TankContext.tsx';
import './index.css'; // Tailwind import

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TankProvider>
      <App />
    </TankProvider>
  </React.StrictMode>,
);