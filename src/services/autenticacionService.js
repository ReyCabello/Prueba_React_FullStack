
import { apiRequest } from './api.js';

export async function iniciarSesion(email, password) {
    const respuesta = await apiRequest('/api/v1/autenticacion/login', {
        method: 'POST',
        body: JSON.stringify({
        email,
        password,
        }),
    });

    return respuesta;
}

export async function registrarUsuario(datosUsuario) {
    return await apiRequest('/api/v1/usuarios/registro', {
        method: 'POST',
        body: JSON.stringify(datosUsuario),
    });
}
