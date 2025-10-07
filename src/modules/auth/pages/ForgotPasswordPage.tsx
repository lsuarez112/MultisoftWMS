import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MTSButton, 
  MTSInput, 
  MTSCard, 
  MTSCardHeader, 
  MTSCardContent, 
  MTSCardActions,
  MTSIcon
} from '@/components';
import { useTheme } from '@/theme/ThemeContext';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { theme, setThemeByName } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Aplicar tema de MultiSoft por defecto
  useEffect(() => {
    setThemeByName('multisoft');
  }, [setThemeByName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError('Por favor ingresa tu correo electrónico');
      return;
    }

    if (!email.includes('@')) {
      setError('Por favor ingresa un correo electrónico válido');
      return;
    }

    setIsLoading(true);
    setError('');

    // Simular envío de correo
    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 2000);
  };

  const handleBackToLogin = () => {
    navigate('/loginPage');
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
            Recuperar Contraseña
          </h1>
          <p 
            className="text-base"
            style={{ color: theme.palette.text.secondary }}
          >
            Ingresa tu correo electrónico para recibir instrucciones
          </p>
        </div>

        {/* Formulario */}
        <MTSCard variant="elevated" padding="large">
          {!success ? (
            <form onSubmit={handleSubmit}>
              <MTSCardContent>
                <div className="space-y-6">
                  {/* Campo Email */}
                  <MTSInput
                    label="Correo Electrónico"
                    type="email"
                    placeholder="tu@email.com"
                    leftIcon={<MTSIcon name="email" size="small" />}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={!!error}
                    helperText={error}
                    fullWidth
                  />

                  {/* Botón de envío */}
                  <MTSButton
                    type="submit"
                    variant="primary"
                    fullWidth
                    size="large"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Enviando...' : 'Enviar Instrucciones'}
                  </MTSButton>

                  {/* Botón de regreso */}
                  <MTSButton
                    type="button"
                    variant="ghost"
                    fullWidth
                    onClick={handleBackToLogin}
                    disabled={isLoading}
                  >
                    Volver al Login
                  </MTSButton>
                </div>
              </MTSCardContent>
            </form>
          ) : (
            <MTSCardContent>
              <div className="text-center space-y-6">
                {/* Icono de éxito */}
                <div className="flex justify-center">
                  <div 
                    className="inline-flex items-center justify-center w-16 h-16 rounded-full"
                    style={{ backgroundColor: theme.palette.success.main }}
                  >
                    <MTSIcon 
                      name="check" 
                      size="large" 
                      color="white"
                    />
                  </div>
                </div>

                {/* Mensaje de éxito */}
                <div>
                  <h2 
                    className="text-xl font-semibold mb-2"
                    style={{ color: theme.palette.text.primary }}
                  >
                    ¡Correo Enviado!
                  </h2>
                  <p 
                    className="text-base"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    Hemos enviado las instrucciones para recuperar tu contraseña a:
                  </p>
                  <p 
                    className="text-base font-medium mt-2"
                    style={{ color: theme.palette.primary.main }}
                  >
                    {email}
                  </p>
                </div>

                {/* Información adicional */}
                <div 
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: theme.palette.info.light }}
                >
                  <p 
                    className="text-sm"
                    style={{ color: theme.palette.info.dark }}
                  >
                    <strong>Nota:</strong> Si no recibes el correo en los próximos minutos, 
                    revisa tu carpeta de spam o contacta al administrador del sistema.
                  </p>
                </div>

                {/* Botón de regreso */}
                <MTSButton
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={handleBackToLogin}
                >
                  Volver al Login
                </MTSButton>
              </div>
            </MTSCardContent>
          )}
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
      </div>
    </div>
  );
}
