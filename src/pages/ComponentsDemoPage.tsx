import React, { useState } from 'react';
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
  MTSIcon
} from '@/components';

export default function ComponentsDemoPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [inputValue, setInputValue] = useState('');

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#f5f5f7' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: '#1d1d1f' }}>
            Componentes MTS - Estilo iPhone
          </h1>
          <p className="text-lg" style={{ color: '#86868b' }}>
            Sistema de componentes elegantes y minimalistas inspirados en el diseño de iPhone
          </p>
          <p className="text-sm" style={{ color: '#86868b' }}>
            Tema MultiSoft aplicado por defecto - Azul marino del logo
          </p>
          
          {/* Theme Selector */}
          <div className="mt-4">
            <ThemeSelector />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Botones */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-xl font-semibold mb-2">Botones</h2>
              <p className="text-sm" style={{ color: '#86868b' }}>
                Botones con diferentes variantes y tamaños
              </p>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <MTSButton variant="primary" size="small">Pequeño</MTSButton>
                  <MTSButton variant="primary" size="medium">Mediano</MTSButton>
                  <MTSButton variant="primary" size="large">Grande</MTSButton>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <MTSButton variant="secondary">Secundario</MTSButton>
                  <MTSButton variant="outline">Outline</MTSButton>
                  <MTSButton variant="ghost">Ghost</MTSButton>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <MTSButton variant="success">Éxito</MTSButton>
                  <MTSButton variant="danger">Peligro</MTSButton>
                  <MTSButton variant="primary" disabled>Deshabilitado</MTSButton>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <MTSButton variant="primary" loading>Cargando</MTSButton>
                  <MTSButton variant="primary" fullWidth>Ancho Completo</MTSButton>
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>

          {/* Inputs */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-xl font-semibold mb-2">Campos de Entrada</h2>
              <p className="text-sm" style={{ color: '#86868b' }}>
                Inputs con iconos y estados de error
              </p>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="space-y-4">
                <MTSInput
                  label="Usuario"
                  placeholder="tu_usuario"
                  leftIcon={<MTSIcon name="user" size="small" />}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
                
                <MTSInput
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  leftIcon={<MTSIcon name="lock" size="small" />}
                  rightIcon={
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ cursor: 'pointer' }}
                    >
                      <MTSIcon 
                        name={showPassword ? 'eye-off' : 'eye'} 
                        size="small" 
                      />
                    </button>
                  }
                  error
                  helperText="La contraseña debe tener al menos 6 caracteres"
                />
                
                <MTSInput
                  label="Email"
                  type="email"
                  placeholder="tu@email.com"
                  leftIcon={<MTSIcon name="email" size="small" />}
                />
                
                <MTSInput
                  label="Teléfono"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  leftIcon={<MTSIcon name="phone" size="small" />}
                />
              </div>
            </MTSCardContent>
          </MTSCard>

          {/* Checkboxes */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-xl font-semibold mb-2">Checkboxes</h2>
              <p className="text-sm" style={{ color: '#86868b' }}>
                Checkboxes elegantes con diferentes estados
              </p>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="space-y-3">
                <MTSCheckbox
                  label="Recordarme"
                  checked={rememberMe}
                  onChange={setRememberMe}
                />
                
                <MTSCheckbox
                  label="Acepto los términos y condiciones"
                />
                
                <MTSCheckbox
                  label="Recibir notificaciones por email"
                  disabled
                />
                
                <MTSCheckbox
                  label="Campo requerido"
                  required
                />
              </div>
            </MTSCardContent>
          </MTSCard>

          {/* Badges */}
          <MTSCard variant="elevated" padding="large">
            <MTSCardHeader>
              <h2 className="text-xl font-semibold mb-2">Badges</h2>
              <p className="text-sm" style={{ color: '#86868b' }}>
                Badges para mostrar estados y etiquetas
              </p>
            </MTSCardHeader>
            <MTSCardContent>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <MTSBadge variant="primary" size="small">Pequeño</MTSBadge>
                  <MTSBadge variant="primary" size="medium">Mediano</MTSBadge>
                  <MTSBadge variant="primary" size="large">Grande</MTSBadge>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <MTSBadge variant="success">Éxito</MTSBadge>
                  <MTSBadge variant="warning">Advertencia</MTSBadge>
                  <MTSBadge variant="error">Error</MTSBadge>
                  <MTSBadge variant="info">Info</MTSBadge>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <MTSBadge variant="default" rounded>Redondeado</MTSBadge>
                  <MTSBadge variant="secondary" rounded>Secundario</MTSBadge>
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>

        {/* Ejemplo de Login */}
        <MTSCard variant="elevated" padding="large" className="mt-8">
          <MTSCardHeader>
            <h2 className="text-xl font-semibold mb-2">Ejemplo de Formulario de Login</h2>
            <p className="text-sm" style={{ color: '#86868b' }}>
              Formulario completo usando todos los componentes
            </p>
          </MTSCardHeader>
          <MTSCardContent>
            <div className="max-w-md mx-auto space-y-4">
              <MTSInput
                label="Usuario"
                placeholder="tu_usuario"
                leftIcon={<MTSIcon name="user" size="small" />}
                error
                helperText="Ingresa tu usuario"
              />
              
              <MTSInput
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                leftIcon={<MTSIcon name="lock" size="small" />}
                rightIcon={
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ cursor: 'pointer' }}
                  >
                    <MTSIcon 
                      name={showPassword ? 'eye-off' : 'eye'} 
                      size="small" 
                    />
                  </button>
                }
                error
                helperText="La contraseña debe tener al menos 6 caracteres"
              />
              
              <MTSCheckbox
                label="Recordarme"
                checked={rememberMe}
                onChange={setRememberMe}
              />
              
              <MTSButton variant="primary" fullWidth size="large">
                Ingresar
              </MTSButton>
            </div>
          </MTSCardContent>
        </MTSCard>
      </div>
    </div>
  );
}
