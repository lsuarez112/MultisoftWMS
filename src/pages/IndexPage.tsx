import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function IndexPage() {
    const nav = useNavigate();
    const [tokenPresent, setTokenPresent] = useState(false);

    useEffect(() => {
        // Chequeo simple: si no hay token, podrías redirigir al login aquí.
        const t = localStorage.getItem('token');
        setTokenPresent(!!t);
        // if (!t) nav('/login'); // ← descomentar si querés forzar protección mínima
    }, [nav]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        sessionStorage.clear();
        nav('/login');
    };

    return (
        <div className="min-h-screen p-6">
            <header className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold">Inicio</h1>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">
                        Sesión: {tokenPresent ? 'activa' : 'no iniciada'}
                    </span>
                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-gray-900 text-white px-3 py-2"
                    >
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <div className="rounded-xl border p-4">
                <p>Bienvenido al IndexPage. Acá iría tu contenido principal.</p>
                {/* Dejá tus widgets/tablas acá */}
            </div>

            {/* Si querés navegación manual:
      <button onClick={() => nav('/login')} className="mt-4 underline">
        Ir al login
      </button>
      */}
        </div>
    );
}
