
import { apiRequest } from './api.js';

export async function obtenerProductos() {
    return apiRequest('/api/v1/productos');
}

export async function obtenerProductoPorId(id) {
    return apiRequest(`/api/v1/productos/${id}`);
}

export async function crearProducto(producto) {
    return apiRequest('/api/v1/productos', {
        method: 'POST',
        body: JSON.stringify(producto)
    });
}

export async function actualizarProducto(id, producto) {
    return apiRequest(`/api/v1/productos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(producto)
    });
}

export async function eliminarProducto(id) {
    return apiRequest(`/api/v1/productos/${id}`, {
        method: 'DELETE'
    });
}
