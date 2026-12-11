
import { apiRequest } from './api.js';

// Registrar una imagen asociada a un producto.
export async function registrarImagen({ url, principal = true, idProducto }) {
    return apiRequest('/api/v1/imagenes', {
        method: 'POST',
        body: JSON.stringify({
            url,
            principal,
            idProducto
        })
    });
}

// Obtener imágenes de un producto.
export async function obtenerImagenesPorProducto(idProducto) {
    return apiRequest(`/api/v1/imagenes/producto/${idProducto}`);
}

// Obtener todas las imágenes.
export async function obtenerImagenes() {
    return apiRequest('/api/v1/imagenes');
}

export async function actualizarImagen(id, datos) {
    return apiRequest(`/api/v1/imagenes/${id}`, { method: 'PUT', body: JSON.stringify(datos) });
}
