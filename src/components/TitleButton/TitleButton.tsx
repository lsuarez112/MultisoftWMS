import { getSaludo } from "@/services/saludoService";

/**
 * `TitleButton` es un compound component que muestra un título principal
 * y un botón que simula una llamada al backend para obtener un saludo.
 *
 * Este componente es ideal como punto de entrada a Multisoft WMS.
 */
export function TitleButton() {
    const handleClick = async () => {
        try {
            const saludo = await getSaludo();
            console.log("🔗 Saludo recibido:", saludo);
        } catch (error) {
            console.error("❌ Error al obtener saludo:", error);
        }
    };

    return (
        <div className="text-center space-y-6">
            <h1 className="text-4xl font-bold text-primary">Multisoft WMS</h1>
            <p className="text-gray-600">Sistema de gestión de almacenes</p>
            <button
                onClick={handleClick}
                className="bg-primary text-white px-6 py-2 rounded bg-blue-800 transition cursor-pointer transform scale-100 hover:scale-105"
            >
                Simular consulta al backend
            </button>
        </div>
    );
}
