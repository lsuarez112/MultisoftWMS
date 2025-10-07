import { useState } from 'react';
import { 
  MTSButton, 
  MTSInput, 
  MTSCard, 
  MTSCardHeader, 
  MTSCardContent, 
  MTSCardActions,
  MTSBadge, 
  ThemeSelector,
  MTSCheckbox,
  MTSIcon,
  MTSNotification,
  AppLayout
} from '@/components';
import { useTheme } from '@/theme/ThemeContext';

export default function ComponentsDemoPage() {
  const { theme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [checked, setChecked] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  }>({
    show: false,
    message: '',
    type: 'info'
  });

  const handleShowNotification = (type: 'success' | 'error' | 'warning' | 'info') => {
    setNotification({
      show: true,
      message: `Esta es una notificación de tipo ${type}`,
      type
    });
  };

  return (
    <AppLayout
      title="Demostración de Componentes"
      subtitle="Catálogo de componentes MTS"
    >
      <h1 
        className="text-3xl font-bold mb-8"
        style={{ color: theme.palette.text.primary }}
      >
        Demostración de Componentes MTS
      </h1>

        {/* Selector de tema */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Selector de Tema</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <ThemeSelector />
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Botones */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Botones</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-4">
                  <h3 className="font-semibold" style={{ color: theme.palette.text.primary }}>Variantes</h3>
                  <div className="space-y-2">
                    <MTSButton variant="primary" fullWidth>Primary</MTSButton>
                    <MTSButton variant="secondary" fullWidth>Secondary</MTSButton>
                    <MTSButton variant="outline" fullWidth>Outline</MTSButton>
                    <MTSButton variant="ghost" fullWidth>Ghost</MTSButton>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="font-semibold" style={{ color: theme.palette.text.primary }}>Tamaños</h3>
                  <div className="space-y-2">
                    <MTSButton variant="primary" size="small" fullWidth>Small</MTSButton>
                    <MTSButton variant="primary" size="medium" fullWidth>Medium</MTSButton>
                    <MTSButton variant="primary" size="large" fullWidth>Large</MTSButton>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold" style={{ color: theme.palette.text.primary }}>Estados</h3>
                  <div className="space-y-2">
                    <MTSButton variant="primary" fullWidth>Normal</MTSButton>
                    <MTSButton variant="primary" disabled fullWidth>Deshabilitado</MTSButton>
                    <MTSButton variant="primary" loading fullWidth>Cargando</MTSButton>
                  </div>
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Inputs */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Campos de Entrada</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold" style={{ color: theme.palette.text.primary }}>Tipos de Input</h3>
                  <MTSInput
                    label="Texto normal"
                    placeholder="Escribe algo..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    fullWidth
                  />
                  <MTSInput
                    label="Con icono izquierdo"
                    placeholder="Buscar..."
                    leftIcon={<MTSIcon name="search" size="small" />}
                    fullWidth
                  />
                  <MTSInput
                    label="Contraseña"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    leftIcon={<MTSIcon name="lock" size="small" />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ cursor: 'pointer' }}
                      >
                        <MTSIcon 
                          name={showPassword ? 'eye-off' : 'eye'} 
                          size="small" 
                        />
                      </button>
                    }
                    fullWidth
                  />
                  <MTSInput
                    label="Con error"
                    placeholder="Campo con error"
                    error={true}
                    helperText="Este es un mensaje de error"
                    fullWidth
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold" style={{ color: theme.palette.text.primary }}>Tamaños de Input</h3>
                  <MTSInput
                    label="Input Pequeño"
                    placeholder="Tamaño small"
                    size="small"
                    fullWidth
                  />
                  <MTSInput
                    label="Input Mediano (por defecto)"
                    placeholder="Tamaño medium"
                    size="medium"
                    fullWidth
                  />
                  <MTSInput
                    label="Input Grande"
                    placeholder="Tamaño large"
                    size="large"
                    fullWidth
                  />
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Inputs con eventos de teclado */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Inputs con Eventos de Teclado</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold" style={{ color: theme.palette.text.primary }}>onKeyDown + onBlur</h3>
                  <MTSInput
                    label="Validar con Enter"
                    placeholder="Presiona Enter para validar"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        console.log('Enter presionado!');
                        alert('Enter presionado - Validando...');
                      }
                    }}
                    onBlur={() => {
                      console.log('Input perdió el foco');
                      alert('Input perdió el foco - Validando...');
                    }}
                    fullWidth
                  />
                  <MTSInput
                    label="Input Pequeño con eventos"
                    placeholder="Presiona Enter (small)"
                    size="small"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        alert('Enter en input pequeño!');
                      }
                    }}
                    fullWidth
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold" style={{ color: theme.palette.text.primary }}>Checkbox</h3>
                  <MTSCheckbox
                    label="Acepto los términos y condiciones"
                    checked={checked}
                    onChange={setChecked}
                  />
                  <MTSCheckbox
                    label="Suscribirse al newsletter"
                    checked={false}
                    onChange={() => {}}
                  />
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Badges */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Badges</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="flex flex-wrap gap-4">
                <MTSBadge variant="primary">Primary</MTSBadge>
                <MTSBadge variant="secondary">Secondary</MTSBadge>
                <MTSBadge variant="success">Success</MTSBadge>
                <MTSBadge variant="warning">Warning</MTSBadge>
                <MTSBadge variant="error">Error</MTSBadge>
                <MTSBadge variant="info">Info</MTSBadge>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Iconos */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Iconos</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="user" size="large" />
                  <p className="mt-2 text-sm">user</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="lock" size="large" />
                  <p className="mt-2 text-sm">lock</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="eye" size="large" />
                  <p className="mt-2 text-sm">eye</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="eye-off" size="large" />
                  <p className="mt-2 text-sm">eye-off</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="search" size="large" />
                  <p className="mt-2 text-sm">search</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="email" size="large" />
                  <p className="mt-2 text-sm">email</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="phone" size="large" />
                  <p className="mt-2 text-sm">phone</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="calendar" size="large" />
                  <p className="mt-2 text-sm">calendar</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="chevron-down" size="large" />
                  <p className="mt-2 text-sm">chevron-down</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="chevron-up" size="large" />
                  <p className="mt-2 text-sm">chevron-up</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="close" size="large" />
                  <p className="mt-2 text-sm">close</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="check" size="large" />
                  <p className="mt-2 text-sm">check</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="warning" size="large" />
                  <p className="mt-2 text-sm">warning</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="info" size="large" />
                  <p className="mt-2 text-sm">info</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="barcode" size="large" />
                  <p className="mt-2 text-sm">barcode</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="qr-code" size="large" />
                  <p className="mt-2 text-sm">qr-code</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <MTSIcon name="qr-code-scan" size="large" />
                  <p className="mt-2 text-sm">qr-code-scan</p>
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Notificaciones */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Notificaciones</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="flex flex-wrap gap-4">
                <MTSButton 
                  variant="primary" 
                  onClick={() => handleShowNotification('success')}
                >
                  Mostrar Success
                </MTSButton>
                <MTSButton 
                  variant="danger" 
                  onClick={() => handleShowNotification('error')}
                >
                  Mostrar Error
                </MTSButton>
                <MTSButton 
                  variant="secondary" 
                  onClick={() => handleShowNotification('warning')}
                >
                  Mostrar Warning
                </MTSButton>
                <MTSButton 
                  variant="outline" 
                  onClick={() => handleShowNotification('info')}
                >
                  Mostrar Info
                </MTSButton>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Cards */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Cards</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <MTSCard variant="elevated" padding="small">
                  <MTSCardHeader>
                    <h4 className="font-semibold">Card Pequeña</h4>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>Con padding pequeño</p>
                  </MTSCardHeader>
                  <MTSCardContent>
                    <p style={{ color: theme.palette.text.secondary }}>
                      Este es el contenido de una card pequeña con padding reducido.
                    </p>
                  </MTSCardContent>
                  <MTSCardActions>
                    <MTSButton variant="primary" size="small">Acción</MTSButton>
                  </MTSCardActions>
                </MTSCard>

                <MTSCard variant="outlined" padding="large">
                  <MTSCardHeader>
                    <h4 className="font-semibold">Card Grande</h4>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>Con padding grande</p>
                  </MTSCardHeader>
                  <MTSCardContent>
                    <p style={{ color: theme.palette.text.secondary }}>
                      Este es el contenido de una card grande con padding amplio y variante outlined.
                    </p>
                  </MTSCardContent>
                  <MTSCardActions>
                    <MTSButton variant="outline" size="small">Cancelar</MTSButton>
                    <MTSButton variant="primary" size="small">Confirmar</MTSButton>
                  </MTSCardActions>
                </MTSCard>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Prueba de Autenticación */}
        <div className="mb-8">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardHeader>
              <h3 className="text-lg font-semibold">Prueba de Autenticación</h3>
            </MTSCardHeader>
            <MTSCardContent>
              <p>Componente de prueba de autenticación removido temporalmente.</p>
            </MTSCardContent>
          </MTSCard>
        </div>

      {/* Notificación flotante */}
      {notification.show && (
        <MTSNotification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(prev => ({ ...prev, show: false }))}
        />
      )}
    </AppLayout>
  );
}
