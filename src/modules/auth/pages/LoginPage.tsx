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
  MTSIcon,
  useNotification
} from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import { AuthAPI, type LoginPayload } from '../api/auth.api';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/auth.service';

export default function LoginPage() {
  const navigate = useNavigate();
  const { theme, setThemeByName } = useTheme();
  const { login } = useAuth();
  const { showNotification, NotificationComponent } = useNotification();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingSession, setIsValidatingSession] = useState(true);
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

  // Validar sesión recordada al cargar la página
  useEffect(() => {
    const checkRememberedSession = async () => {
      try {
        // Obtener datos del localStorage
        const token = localStorage.getItem('auth_token');
        const userStr = localStorage.getItem('auth_user');
        const remember = localStorage.getItem('auth_remember');

        if (token && userStr && remember === 'true') {
          // Llamar directamente al endpoint de validación
          const response = await AuthAPI.validateLogin();
          
          if (response.status === 'OK') {
            // Sesión válida - redirigir directamente
            showNotification('Sesión recordada', 'success');
            setTimeout(() => {
              navigate('/');
            }, 1500);
          } else {
            // Sesión inválida - limpiar
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_user');
            localStorage.removeItem('auth_remember');
          }
        }
      } catch (error) {
        console.error('Error checking remembered session:', error);
        // Limpiar en caso de error
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        localStorage.removeItem('auth_remember');
      } finally {
        setIsValidatingSession(false);
      }
    };

    // Solo verificar si hay datos de sesión recordada
    const token = localStorage.getItem('auth_token');
    const userStr = localStorage.getItem('auth_user');
    const remember = localStorage.getItem('auth_remember');

    if (token && userStr && remember === 'true') {
      checkRememberedSession();
    } else {
      setIsValidatingSession(false);
    }
  }, []); // Sin dependencias para evitar loops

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

    setErrors(newErrors);
    return !newErrors.username;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsLoading(true);
      try {
        // Paso 1: Inicializar autenticación para obtener nonce
        const initResponse = await AuthAPI.init();

        if (initResponse.status === 'OK') {
          // Paso 2: Realizar login con las credenciales
          const loginPayload: LoginPayload = {
            user: formData.username,
            pass: formData.password,
            nonce: initResponse.nonce,
            remember: rememberMe
          };

          const loginResponse = await AuthAPI.login(loginPayload);
          
          if (loginResponse.status === 'OK') {
            // Login exitoso
            if (loginResponse.token && loginResponse.user) {
              // Usar el hook de autenticación para guardar los datos
              login(loginResponse.token, loginResponse.user, rememberMe);
            }

            // Mostrar notificación de éxito
            showNotification('¡Inicio de sesión exitoso!', 'success');

            // Esperar 1.5 segundos antes de redirigir para que se vea la notificación
            setTimeout(() => {
              navigate('/');
            }, 1500);
          } else {
            // Error en el login
            setErrors({
              username: 'Credenciales inválidas',
              password: 'Credenciales inválidas'
            });
          }
        } else {
          // Error en la inicialización
          setErrors({
            username: 'Error de conexión',
            password: 'Error de conexión'
          });
        }
      } catch (error) {
        console.error('Error durante el login:', error);
        setErrors({
          username: 'Error de conexión',
          password: 'Error de conexión'
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Mostrar pantalla de carga mientras se valida la sesión
  if (isValidatingSession) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{
          background: `linear-gradient(135deg, ${theme.palette.primary.light}20 0%, ${theme.palette.primary.main}20 100%)`
        }}
      >
        <div className="text-center">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-xl mb-4 animate-spin"
            style={{ backgroundColor: theme.palette.primary.main }}
          >
            <span
              className="text-2xl font-bold"
              style={{ color: theme.palette.primary.contrastText }}
            >
              MS
            </span>
          </div>
          <p
            className="text-base"
            style={{ color: theme.palette.text.secondary }}
          >
            Verificando sesión...
          </p>
        </div>
      </div>
    );
  }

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

                {/* Enlace de recuperación de contraseña */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => navigate('/forgot-password')}
                    className="text-sm hover:underline cursor-pointer"
                    style={{ color: theme.palette.primary.main }}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                {/* Botón de ingreso */}
                <MTSButton
                  type="submit"
                  variant="primary"
                  fullWidth
                  size="large"
                  disabled={isLoading}
                >
                  {isLoading ? 'Ingresando...' : 'Ingresar'}
                </MTSButton>
              </div>
            </MTSCardContent>
          </form>
        </MTSCard>

        {/* Footer */}
        <div className="text-center mt-6">
          <a
            href="https://multisoft.com.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm hover:underline transition-colors duration-200"
            style={{ color: theme.palette.text.secondary }}
          >
            © 2025 MultiSoft. Todos los derechos reservados.
          </a>
        </div>
      </div>
      
      {/* Componente de notificación */}
      <NotificationComponent />
    </div>
  );
}
