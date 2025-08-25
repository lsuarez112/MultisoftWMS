import { useState, useEffect } from 'react';

export function useDebouncedValue<T>(value: T, delay = 500) {
  const [d, setD] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setD(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return d;
}
