// src/hooks/useLocalStorage.ts
import { useState, useEffect } from 'react';

/**
 * Хук для синхронизации состояния с localStorage
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  
  // Получаем начальное значение из localStorage или используем переданное
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Fehler beim Lesen von localStorage:', error);
      return initialValue;
    }
  });

  // useEffect для синхронизации при изменении storedValue
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error('Fehler beim Schreiben in localStorage:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}