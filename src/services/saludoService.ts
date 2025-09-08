/**
 * Simula una llamada a un endpoint del backend que devuelve un saludo.
 * Reemplazable luego por una llamada fetch real.
 */
export async function getSaludo(): Promise<string> {
    try {
        const response = await fetch('/getData/getProveedores?_codi_=00011');

        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        return 'Proveedores cargados correctamente.';
    } catch (error) {
        return 'Error al conectar con el backend';
    }
}

