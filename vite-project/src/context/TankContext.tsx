// src/context/TankContext.tsx
import React, { createContext, useContext, useState, type ReactNode, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLokalStorage';

// --- TYPEN DEFINITION ---

export type TankStatus = 'empty' | 'full' | 'reserved' | 'to_be_emptied' | 'config-error';
type FilterType = 'all' | 'empty' | 'full';

export interface WineDetails {
  year: number;
  variety: string;
  quality: string;
  addedAt: string;
}

export interface TankData {
  id: string; // Tank ID (e.g., "1", "A5", "KW-01")
  status: TankStatus;
  wineDetails: WineDetails | null;
}

export interface TankConfig {
  position: number; // Feste Position 1-100
  id: string; // Tank ID
  volume: string;
}

// --- INITIALISIERUNG ---

const MAX_TANKS = 100;
const DATA_KEY = 'WINE_TANK_DATA_V3';
const CONFIG_KEY = 'WINE_TANK_CONFIG_V2';

const generateDefaultConfig = (): TankConfig[] => {
  const config: TankConfig[] = [];
  for (let i = 1; i <= MAX_TANKS; i++) {
    config.push({
      position: i,
      id: i.toString(),
      volume: '5,000 L',
    });
  }
  return config;
};

// --- CONTEXT TYPEN ---

interface TankContextType {
  tanksConfig: TankConfig[];
  tanksData: Record<string, TankData>;
  currentFilter: FilterType;
  selectedTankId: string | null;
  message: { text: string; type: 'success' | 'error' | 'info' | 'warning' } | null;
  
  // UI Actions
  openDetailsModal: (tankId: string) => void;
  closeModal: () => void;
  filterTanks: (filter: FilterType) => void;
  showMessage: (text: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  
  // Logic Actions
  saveConfig: (newConfig: TankConfig[]) => void;
  updateTankStatus: (tankId: string, status: TankStatus, details?: WineDetails) => void;
}

// --- CONTEXT ERSTELLUNG ---

const TankContext = createContext<TankContextType | undefined>(undefined);

export const TankProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tanksConfig, setTanksConfig] = useLocalStorage<TankConfig[]>(CONFIG_KEY, generateDefaultConfig());
  const [tanksDataStorage, setTanksDataStorage] = useLocalStorage<Record<string, TankData>>(DATA_KEY, {});
  
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [selectedTankId, setSelectedTankId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  // Initialisierung/Aktualisierung der Datenstruktur basierend auf Konfiguration
  const tanksData: Record<string, TankData> = tanksConfig.reduce((acc, config) => {
      const existingData = tanksDataStorage[config.id] || tanksDataStorage[config.position.toString()];
      
      acc[config.id] = {
          id: config.id,
          status: existingData?.status || 'empty',
          wineDetails: existingData?.wineDetails || null
      };
      return acc;
  }, {} as Record<string, TankData>);


  const showMessage = useCallback((text: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  }, []);

  const openDetailsModal = useCallback((tankId: string) => {
    setSelectedTankId(tankId);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedTankId(null);
  }, []);

  const filterTanks = useCallback((filter: FilterType) => {
    setCurrentFilter(filter);
  }, []);
  
  // Speichert die Konfiguration und migriert die Daten
  const saveConfig = useCallback((newConfig: TankConfig[]) => {
    const oldConfigMap = tanksConfig.reduce((map, item) => {
        map[item.position] = item.id;
        return map;
    }, {} as Record<number, string>);

    const newTankData: Record<string, TankData> = {};
    const oldTankData = tanksData; 

    newConfig.forEach(newConfigItem => {
        const position = newConfigItem.position;
        const newId = newConfigItem.id;
        const oldId = oldConfigMap[position];

        if (oldId && oldTankData[oldId]) {
            // Daten migrieren
            newTankData[newId] = { ...oldTankData[oldId], id: newId };
        } else {
            // Neuer oder leerer Tank
            newTankData[newId] = { id: newId, status: 'empty', wineDetails: null };
        }
    });

    setTanksConfig(newConfig);
    setTanksDataStorage(newTankData);
    showMessage('Tank-Konfiguration erfolgreich gespeichert und angewendet!', 'success');
    closeModal();
  }, [tanksConfig, tanksData, setTanksConfig, setTanksDataStorage, showMessage, closeModal]);

  // Aktualisiert den Status eines Tanks
  const updateTankStatus = useCallback((tankId: string, status: TankStatus, details: WineDetails | null = null) => {
    if (!tanksData[tankId]) {
      showMessage(`Fehler: Tank ${tankId} nicht gefunden.`, 'error');
      return;
    }

    setTanksDataStorage(prev => ({
        ...prev,
        [tankId]: {
            ...prev[tankId],
            status: status,
            wineDetails: details || (status === 'empty' ? null : prev[tankId]?.wineDetails || null)
        }
    }));
    showMessage(`Tank ${tankId} Status auf "${status.replace('_', ' ')}" gesetzt.`, 'success');
    closeModal();
  }, [setTanksDataStorage, showMessage, closeModal]);


  const value = {
    tanksConfig,
    tanksData,
    currentFilter,
    selectedTankId,
    message,
    openDetailsModal,
    closeModal,
    filterTanks,
    showMessage,
    saveConfig,
    updateTankStatus,
  };

  return <TankContext.Provider value={value}>{children}</TankContext.Provider>;
};

export const useTank = () => {
  const context = useContext(TankContext);
  if (context === undefined) {
    throw new Error('useTank muss innerhalb eines TankProvider verwendet werden');
  }
  return context;
};