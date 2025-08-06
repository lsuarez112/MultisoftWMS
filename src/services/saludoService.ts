/**
 * Simula una llamada a un endpoint del backend que devuelve un saludo.
 * Reemplazable luego por una llamada fetch real.
 */
export async function getSaludo(): Promise<string> {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve("¡Hola desde el backend de Multisoft!");
        }, 800);
    });
}
