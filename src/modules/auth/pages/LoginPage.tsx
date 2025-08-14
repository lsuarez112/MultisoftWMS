import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useTheme } from '@/theme/ThemeContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { theme, setThemeByName } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [errors, setErrors] = useState({
    username: '',
    password: '',
  });

  // Aplicar tema de MultiSoft por defecto
  useEffect(() => {
    setThemeByName('multisoft');
  }, [setThemeByName]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Limpiar error cuando el usuario empieza a escribir
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      username: '',
      password: '',
    };

    if (!formData.username.trim()) {
      newErrors.username = 'Ingresa tu usuario';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Ingresa tu contraseña';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    setErrors(newErrors);
    return !newErrors.username && !newErrors.password;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Aquí iría la lógica de autenticación
      console.log('Formulario enviado:', formData);
      navigate('/');
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{ 
        background: `linear-gradient(135deg, ${theme.palette.primary.light}20 0%, ${theme.palette.primary.main}20 100%)`
      }}
    >
      <div className="w-full max-w-md">
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="mb-4">
            <div 
              className="inline-flex items-center justify-center w-16 h-16 rounded-xl mb-4"
              style={{ backgroundColor: theme.palette.primary.main }}
            >
              <span 
                className="text-2xl font-bold"
                style={{ color: theme.palette.primary.contrastText }}
              >
                MS
              </span>
            </div>
          </div>
          <h1 
            className="text-2xl font-bold mb-2"
            style={{ color: theme.palette.text.primary }}
          >
            Ingreso al Portal
          </h1>
          <p 
            className="text-base"
            style={{ color: theme.palette.text.secondary }}
          >
            Autentícate con tu usuario y contraseña
          </p>
        </div>

        {/* Formulario de login */}
        <MTSCard variant="elevated" padding="large">
          <form onSubmit={handleSubmit}>
            <MTSCardContent>
              <div className="space-y-6">
                {/* Campo Usuario */}
                <MTSInput
                  label="Usuario"
                  placeholder="tu_usuario"
                  leftIcon={<MTSIcon name="user" size="small" />}
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  error={!!errors.username}
                  helperText={errors.username}
                  fullWidth
                />

                {/* Campo Contraseña */}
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
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  error={!!errors.password}
                  helperText={errors.password}
                  fullWidth
                />

                {/* Checkbox Recordarme */}
                <MTSCheckbox
                  label="Recordarme"
                  checked={rememberMe}
                  onChange={setRememberMe}
                />

                {/* Botón de ingreso */}
                <MTSButton
                  type="submit"
                  variant="primary"
                  fullWidth
                  size="large"
                >
                  Ingresar
                </MTSButton>
              </div>
            </MTSCardContent>
          </form>
        </MTSCard>

        {/* Footer */}
        <div className="text-center mt-6">
          <p 
            className="text-sm"
            style={{ color: theme.palette.text.secondary }}
          >
            © 2025 MultiSoft
          </p>
        </div>

        {/* Selector de tema (opcional, para desarrollo) */}
        <div className="mt-6 flex justify-center">
          <ThemeSelector showLabels={false} />
        </div>
      </div>
    </div>
  );
}
