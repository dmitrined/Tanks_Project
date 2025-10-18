// src/App.tsx
import React, { useState, useMemo } from 'react';
import { useTank } from './context/TankContext';
import TankElement from './components/TankElement';
import { TankDetailsModal } from './components/TankDetailsModal';
import ConfigModal from './components/ConfigModal';
// Путь к стилям теперь верен (./styles/), так как styles/ находится внутри src/
import styles from './styles/TankPlan.module.css';

const App: React.FC = () => {
  const { tanksConfig, tanksData, currentFilter, filterTanks, selectedTankId, message } = useTank();
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // Фильтрация Tank'ов
  const filteredConfig = useMemo(() => {
    return tanksConfig.filter(config => {
      const data = tanksData[config.id];
      const status = data?.status || 'config-error';
      
      const isFullCategory = status === 'full' || status === 'reserved';
      const isEmptyCategory = status === 'empty' || status === 'to_be_emptied';

      if (currentFilter === 'empty') return isEmptyCategory;
      if (currentFilter === 'full') return isFullCategory;
      return true; // 'all'
    });
  }, [tanksConfig, tanksData, currentFilter]);
  
  // Компоненты для фильтрации
  const getFilterButtonClass = (filter: 'all' | 'empty' | 'full') => {
    const base = 'filter-btn font-semibold py-2 px-4 rounded-lg mr-2 transition duration-150 shadow-md';
    const activeRing = currentFilter === filter ? 'ring-4 ring-offset-2 ring-gray-400 ring-offset-white' : '';
    
    if (filter === 'all') return `${base} bg-gray-600 hover:bg-gray-700 text-white ${activeRing}`;
    if (filter === 'empty') return `${base} bg-green-600 hover:bg-green-700 text-white ${activeRing}`;
    if (filter === 'full') return `${base} bg-red-600 hover:bg-red-700 text-white ${activeRing}`;
    return base;
  };

  const getMessageBoxClass = () => {
      if (!message) return 'hidden translate-x-full';
      let bgColor = 'bg-green-500';
      if (message.type === 'error') bgColor = 'bg-red-500';
      else if (message.type === 'info') bgColor = 'bg-blue-500';
      else if (message.type === 'warning') bgColor = 'bg-orange-500';

      return `${bgColor} text-white p-3 rounded-lg shadow-lg z-50 transition-transform ${message ? 'translate-x-0' : 'translate-x-full'}`;
  };

  return (
    <div className="p-4">
      {/* Message Box */}
      <div id="message-box" className={`fixed top-4 right-4 ${getMessageBoxClass()}`}>
          {message?.text}
      </div>

      {/* Header und Konfiguration */}
      <header className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Wein-Tank-Management (1 - 100)</h1>
        
        <div className="flex flex-col sm:flex-row justify-center items-center mt-2 space-y-2 sm:space-y-0 sm:space-x-4">
          <p id="auth-status" className="text-sm text-gray-600">Status: Lokaler Speicher (localStorage)</p>
          <button onClick={() => setIsConfigModalOpen(true)} className="px-3 py-1 bg-indigo-500 text-white text-sm rounded-lg font-semibold hover:bg-indigo-600 transition duration-150 shadow-md">
            Tank-Konfiguration
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-3">
          <span className="text-green-600 font-bold">Grün</span>: Leer | 
          <span className="text-red-600 font-bold">Rot</span>: Gefüllt | 
          <span className="text-yellow-600 font-bold">Gelb</span>: Reserviert | 
          <span className="text-blue-600 font-bold">Blau</span>: Wird Leer. 
          Zum Verwalten antippen.
        </p>
      </header>

      {/* Filter-Buttons */}
      <div id="filter-controls" className="text-center mb-6">
        <button onClick={() => filterTanks('all')} className={getFilterButtonClass('all')}>
          Alle Tanks
        </button>
        <button onClick={() => filterTanks('empty')} className={getFilterButtonClass('empty')}>
          Leere Tanks (Grün/Blau)
        </button>
        <button onClick={() => filterTanks('full')} className={getFilterButtonClass('full')}>
          Gefüllte Tanks (Rot/Gelb)
        </button>
      </div>

      {/* Tank Plan Container */}
      <div 
        id="plan-container" 
        // *** ИСПРАВЛЕНИЕ: Добавлен класс mx-auto для центрирования ***
        className={`mx-auto ${styles.planContainer}`}
      >
        {filteredConfig.map(config => (
          <TankElement key={config.position} config={config} />
        ))}
      </div>

      {/* Modals */}
      {selectedTankId && <TankDetailsModal />}
      {isConfigModalOpen && <ConfigModal onClose={() => setIsConfigModalOpen(false)} initialConfig={tanksConfig} />}
    </div>
  );
};

export default App;