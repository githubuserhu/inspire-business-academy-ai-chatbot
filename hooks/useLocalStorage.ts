import { useState, useEffect } from 'react';

// Fix: Updated the type definition for the setter function to allow functional updates.
function useLocalStorage<T,>(key: string, initialValue: T): [T, (value: T | ((prevState: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((prevState: T) => T)) => {
    try {
      // FIX: Use the functional update form of the state setter (`setStoredValue`).
      // This guarantees that `prevState` is the most up-to-date state,
      // preventing race conditions where rapid state updates (like adding a user message, then a bot message)
      // could overwrite each other due to stale closures.
      setStoredValue(prevState => {
        const valueToStore = value instanceof Function ? value(prevState) : value;
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        return valueToStore;
      });
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key) {
        try {
          setStoredValue(e.newValue ? JSON.parse(e.newValue) : initialValue);
        } catch (error) {
          console.error(error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue]);

  return [storedValue, setValue];
}

export default useLocalStorage;