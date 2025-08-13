import { useEffect, useMemo, useState } from 'react';
import { AuthAPI } from '@/api/auth.api';
import { useNavigate } from 'react-router-dom';

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  Divider
} from '@mui/material';
import { Visibility, VisibilityOff, Refresh } from '@mui/icons-material';

export default function LoginPage() {
  const nav = useNavigate();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [nonce, setNonce] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState<boolean>(() => localStorage.getItem('remember') === '1');

  const canSubmit = useMemo(
    () => !loading && !!nonce && user.trim().length > 0 && pass.length > 0,
    [loading, nonce, user, pass]
  );

  useEffect(() => {
    (async () => {
      try {
        const init = await AuthAPI.init(); // crea cookie + nonce en el back
        setNonce(init.nonce);
      } catch (e: any) {
        setErr(e?.message ?? 'No se pudo inicializar el login');
      }
    })();
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setErr(null);
    setLoading(true);
    try {
      // mandamos remember al back para que ajuste expiración si corresponde
      const res = await AuthAPI.login({ user, pass, nonce, remember } as any);
      if (!res.token) throw new Error(res.statusMsg || 'Token no recibido');

      if (remember) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('remember', '1');
        sessionStorage.removeItem('token');
      } else {
        sessionStorage.setItem('token', res.token);
        localStorage.setItem('remember', '0');
        localStorage.removeItem('token');
      }

      nav('/');
    } catch (e: any) {
      setErr(e?.message ?? 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  };

  const renewNonce = async () => {
    try {
      const init = await AuthAPI.init();
      setNonce(init.nonce);
    } catch (e: any) {
      setErr(e?.message ?? 'No se pudo renovar el nonce');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: (t) => (t.palette.mode === 'dark' ? 'background.default' : '#f5f7fb'),
        display: 'grid',
        placeItems: 'center',
        p: 2
      }}
    >
      <Paper component="form" onSubmit={onSubmit} elevation={3} sx={{ p: 3, width: '100%', maxWidth: 420 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={600}>
            Iniciar sesión
          </Typography>

          {err && <Alert severity="error">{err}</Alert>}

          <TextField
            label="Usuario"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            fullWidth
            autoComplete="username"
            required
          />

          <TextField
            label="Contraseña"
            type={showPass ? 'text' : 'password'}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            fullWidth
            autoComplete="current-password"
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onClick={() => setShowPass((s) => !s)}
                    edge="end"
                  >
                    {showPass ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
            }
            label="Recordarme"
          />

          <Stack direction="row" alignItems="center" spacing={1} sx={{ color: 'text.secondary' }}>
            <Typography variant="caption">Nonce: {nonce ? 'listo' : 'cargando…'}</Typography>
            <IconButton size="small" onClick={renewNonce} aria-label="Renovar nonce">
              <Refresh fontSize="small" />
            </IconButton>
          </Stack>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={!canSubmit}
            sx={{ textTransform: 'none' }}
          >
            {loading ? 'Ingresando…' : 'Ingresar'}
          </Button>

          {/* Extras opcionales
          <Divider>o</Divider>
          <Button variant="outlined">Entrar como invitado</Button>
          */}
        </Stack>
      </Paper>
    </Box>
  );
}
