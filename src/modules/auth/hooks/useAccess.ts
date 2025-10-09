import { useState, useEffect } from 'react';
import { API } from '@/lib/api';

export type UserAccess = {
  picking: boolean;
  pickingControl: boolean;
  packing: boolean;
  packingControl: boolean;
  remitos: boolean;
};

const defaultAccess: UserAccess = {
  picking: false,
  pickingControl: false,
  packing: false,
  packingControl: false,
  remitos: false,
};

export function useAccess() {
  const [access, setAccess] = useState<UserAccess>(defaultAccess);
  const [loading, setLoading] = useState(true);

  const loadAccess = async () => {
    try {
      setLoading(true);
      const response = await API.auth.me();
      
      if (response.status === 'OK' && response.user?.access) {
        setAccess(response.user.access);
      } else {
        setAccess(defaultAccess);
      }
    } catch (error) {
      console.error('Error al cargar permisos de acceso:', error);
      setAccess(defaultAccess);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccess();
  }, []);

  const hasAccess = (module: keyof UserAccess): boolean => {
    return access[module] === true;
  };

  const hasAnyAccess = (...modules: Array<keyof UserAccess>): boolean => {
    return modules.some(module => access[module] === true);
  };

  const hasAllAccess = (...modules: Array<keyof UserAccess>): boolean => {
    return modules.every(module => access[module] === true);
  };

  return {
    access,
    loading,
    hasAccess,
    hasAnyAccess,
    hasAllAccess,
    reload: loadAccess,
  };
}

