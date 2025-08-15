import React, { useState, useEffect } from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSIcon } from './MTSIcon';

export interface MTSNotificationProps {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  onClose?: () => void;
  show?: boolean;
}

export function MTSNotification({ 
  message, 
  type = 'info', 
  duration = 3000, 
  onClose, 
  show = true 
}: MTSNotificationProps) {
  const { theme } = useTheme();
  const [isVisible, setIsVisible] = useState(show);

  useEffect(() => {
    setIsVisible(show);
  }, [show]);

  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: 'white',
          color: theme.palette.success.dark,
          borderColor: theme.palette.success.main,
          borderLeftColor: theme.palette.success.main,
        };
      case 'error':
        return {
          backgroundColor: 'white',
          color: theme.palette.error.dark,
          borderColor: theme.palette.error.main,
          borderLeftColor: theme.palette.error.main,
        };
      case 'warning':
        return {
          backgroundColor: 'white',
          color: theme.palette.warning.dark,
          borderColor: theme.palette.warning.main,
          borderLeftColor: theme.palette.warning.main,
        };
      case 'info':
      default:
        return {
          backgroundColor: 'white',
          color: theme.palette.info.dark,
          borderColor: theme.palette.info.main,
          borderLeftColor: theme.palette.info.main,
        };
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'check';
      case 'error':
        return 'warning';
      case 'warning':
        return 'warning';
      case 'info':
      default:
        return 'info';
    }
  };

  if (!isVisible) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 max-w-sm w-full shadow-lg rounded-lg border-l-4 transform transition-all duration-300 ease-in-out"
      style={getTypeStyles()}
    >
      <div className="flex items-center p-4">
        <div className="flex-shrink-0">
          <MTSIcon name={getIcon()} size="medium" />
        </div>
        <div className="ml-3 flex-1">
          <p className="text-sm font-medium">{message}</p>
        </div>
        <div className="ml-4 flex-shrink-0">
          <button
            onClick={() => {
              setIsVisible(false);
              onClose?.();
            }}
            className="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors duration-200"
          >
            <MTSIcon name="close" size="small" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Hook para usar notificaciones
export function useNotification() {
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  }>({
    show: false,
    message: '',
    type: 'info',
  });

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setNotification({ show: true, message, type });
  };

  const hideNotification = () => {
    setNotification(prev => ({ ...prev, show: false }));
  };

  const NotificationComponent = () => (
    <MTSNotification
      show={notification.show}
      message={notification.message}
      type={notification.type}
      onClose={hideNotification}
    />
  );

  return {
    showNotification,
    hideNotification,
    NotificationComponent,
  };
}
