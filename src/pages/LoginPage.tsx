import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthAPI } from '@/modules/auth/api/auth.api';
import { 
  MTSButton, 
  MTSInput, 
  MTSCard, 
  MTSCardHeader, 
  MTSCardContent, 
  MTSCardActions,
  MTSBadge, 
  MTSCheckbox,
  MTSIcon
} from '@/components';
import { useTheme } from '@/theme/ThemeContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { theme, setThemeByName } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  // Aplicar tema de MultiSoft por defecto
  useEffect(() => {
    setThemeByName('multisoft');
  }, [setThemeByName]);

  // Inicializar nonce al cargar
  useEffect(() => {
    const initAuth = async () => {
      try {
        const init = await AuthAPI.init();
        setNonce(init.nonce);
      } catch (e: any) {
        setError(e?.message ?? 'No se pudo inicializar el login');
      }
    };
    initAuth();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Limpiar error cuando el usuario empieza a escribir
    if (error) {
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username.trim() || !formData.password.trim()) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (!nonce) {
      setError('Sistema no inicializado. Recarga la página.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await AuthAPI.login({ 
        user: formData.username, 
        pass: formData.password, 
        nonce, 
        remember: rememberMe,
        token: '' // Campo requerido por la interfaz pero no usado en login inicial
      });

      if (!response.token) {
        throw new Error(response.statusMsg || 'Token no recibido');
      }

      // Guardar token según la opción "recordarme"
      if (rememberMe) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('remember', '1');
        sessionStorage.removeItem('token');
      } else {
        sessionStorage.setItem('token', response.token);
        localStorage.setItem('remember', '0');
        localStorage.removeItem('token');
      }

      // Redirigir al módulo orders
      navigate('/orders');
    } catch (e: any) {
      setError(e?.message ?? 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  };

  const handleDeveloperClick = () => {
    window.open('https://multisoft.com.ar/home', '_blank');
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
            WMS
          </h1>
          <p 
            className="text-base"
            style={{ color: theme.palette.text.secondary }}
          >
            Warehouse Management System
          </p>
        </div>

        {/* Formulario de login */}
        <MTSCard variant="elevated" padding="large">
          <form onSubmit={handleSubmit}>
            <MTSCardContent>
              <div className="space-y-6">
                {/* Mensaje de error */}
                {error && (
                  <div 
                    className="p-3 rounded-md text-sm"
                    style={{ 
                      backgroundColor: theme.palette.error.light,
                      color: theme.palette.error.dark,
                      border: `1px solid ${theme.palette.error.main}`
                    }}
                  >
                    {error}
                  </div>
                )}

                {/* Campo Usuario */}
                <MTSInput
                  label="Usuario"
                  placeholder="tu_usuario"
                  leftIcon={<MTSIcon name="user" size="small" />}
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  fullWidth
                  disabled={loading}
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
                      disabled={loading}
                    >
                      <MTSIcon 
                        name={showPassword ? 'eye-off' : 'eye'} 
                        size="small" 
                      />
                    </button>
                  }
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  fullWidth
                  disabled={loading}
                />

                {/* Checkbox Recordarme */}
                <MTSCheckbox
                  label="Recordarme"
                  checked={rememberMe}
                  onChange={setRememberMe}
                  disabled={loading}
                />

                {/* Botón de ingreso */}
                <MTSButton
                  type="submit"
                  variant="primary"
                  fullWidth
                  size="large"
                  loading={loading}
                  disabled={loading || !nonce}
                >
                  {loading ? 'Ingresando...' : 'Ingresar'}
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
          <button
            onClick={handleDeveloperClick}
            className="text-sm mt-1 hover:underline transition-all duration-200"
            style={{ 
              color: theme.palette.primary.main,
              cursor: 'pointer'
            }}
          >
            Desarrollado por MultiSoft
          </button>
        </div>
      </div>
    </div>
  );
}
