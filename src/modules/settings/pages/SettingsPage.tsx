import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MTSButton,
  MTSCard,
  MTSCardHeader,
  MTSCardContent,
  MTSInput,
  MTSCheckbox,
  ThemeSelector,
  AppLayout
} from '@/components';
import { useAuth } from '@/modules/auth/hooks/useAuth';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sound: false
    },
    display: {
      compactMode: false,
      showAnimations: true
    },
    privacy: {
      shareAnalytics: true,
      allowCookies: true
    }
  });

  const handleSettingChange = (category: string, setting: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [setting]: value
      }
    }));
  };

  return (
    <AppLayout
      title="Configuración"
      subtitle="Personaliza tu experiencia"
      showBackButton
    >
      <div className="max-w-4xl mx-auto space-y-6">
          {/* Información del usuario */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-lg font-semibold">Información del Usuario</h2>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MTSInput
                  label="Nombre"
                  value={user?.name || ''}
                  disabled
                  fullWidth
                />
                <MTSInput
                  label="Rol"
                  value={user?.role || ''}
                  disabled
                  fullWidth
                />
              </div>
            </MTSCardContent>
          </MTSCard>

          {/* Apariencia */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-lg font-semibold">Apariencia</h2>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Tema</label>
                  <ThemeSelector />
                </div>
                
                <MTSCheckbox
                  label="Modo compacto"
                  checked={settings.display.compactMode}
                  onChange={(value) => handleSettingChange('display', 'compactMode', value)}
                />
                
                <MTSCheckbox
                  label="Mostrar animaciones"
                  checked={settings.display.showAnimations}
                  onChange={(value) => handleSettingChange('display', 'showAnimations', value)}
                />
              </div>
            </MTSCardContent>
          </MTSCard>

          {/* Notificaciones */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-lg font-semibold">Notificaciones</h2>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="space-y-4">
                <MTSCheckbox
                  label="Notificaciones por email"
                  checked={settings.notifications.email}
                  onChange={(value) => handleSettingChange('notifications', 'email', value)}
                />
                
                <MTSCheckbox
                  label="Notificaciones push"
                  checked={settings.notifications.push}
                  onChange={(value) => handleSettingChange('notifications', 'push', value)}
                />
                
                <MTSCheckbox
                  label="Sonidos de notificación"
                  checked={settings.notifications.sound}
                  onChange={(value) => handleSettingChange('notifications', 'sound', value)}
                />
              </div>
            </MTSCardContent>
          </MTSCard>

          {/* Privacidad */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-lg font-semibold">Privacidad</h2>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="space-y-4">
                <MTSCheckbox
                  label="Compartir datos de uso (anónimos)"
                  checked={settings.privacy.shareAnalytics}
                  onChange={(value) => handleSettingChange('privacy', 'shareAnalytics', value)}
                />
                
                <MTSCheckbox
                  label="Permitir cookies"
                  checked={settings.privacy.allowCookies}
                  onChange={(value) => handleSettingChange('privacy', 'allowCookies', value)}
                />
              </div>
            </MTSCardContent>
          </MTSCard>

          {/* Acciones */}
          <div className="flex justify-end space-x-4">
            <MTSButton
              variant="outline"
              onClick={() => navigate('/')}
            >
              Cancelar
            </MTSButton>
            <MTSButton
              variant="primary"
              onClick={() => {
                // Aquí se guardarían las configuraciones
                navigate('/');
              }}
            >
              Guardar Cambios
            </MTSButton>
          </div>
        </div>
      </AppLayout>
    );
  }
