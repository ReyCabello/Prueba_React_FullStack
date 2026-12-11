import { apiRequest } from './api';

export function obtenerUsuarios() {
    return apiRequest('/api/v1/usuarios');
}

export function actualizarUsuario(id, datos) {
    return apiRequest(`/api/v1/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(datos) });
}

export function actualizarRolUsuario(id, idRol) {
    return apiRequest(`/api/v1/usuarios/${id}/rol`, { method: 'PATCH', body: JSON.stringify({ idRol }) });
}

export function actualizarEstadoUsuario(id, activo) {
    return apiRequest(`/api/v1/usuarios/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ activo }) });
}
