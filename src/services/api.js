
const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');
const API_VERSION_PREFIX = '/api/v1';

function construirUrl(path) {
    const apiIncluyePrefijo = API_URL?.endsWith(API_VERSION_PREFIX);
    const ruta = apiIncluyePrefijo &&
        (path === API_VERSION_PREFIX || path.startsWith(`${API_VERSION_PREFIX}/`))
        ? path.slice(API_VERSION_PREFIX.length)
        : path;

    return `${API_URL}${ruta}`;
}

// Funciones proporcionadas por AuthContext.
let renovarSesionActual = null;

export function configurarAutenticacion(renovarSesion) {
    renovarSesionActual = renovarSesion;

    return () => {
        if (renovarSesionActual === renovarSesion) {
            renovarSesionActual = null;
        }
    };
}

function esRutaAutenticacion(path) {
    return (
        path.includes('/autenticacion/login') ||
        path.includes('/autenticacion/refresh') ||
        path.includes('/autenticacion/logout')
    );
}

async function ejecutarPeticion(path, options, reintento = false) {
    const {
        retryOnUnauthorized = true,
        ...fetchOptions
    } = options;

    const token = sessionStorage.getItem('accessToken');

    const headers = {
        ...(fetchOptions.body instanceof FormData
            ? {}
            : fetchOptions.body
                ? { 'Content-Type': 'application/json' }
                : {}),
        ...fetchOptions.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    } else {
        delete headers.Authorization;
    }

    const response = await fetch(construirUrl(path), {
        ...fetchOptions,
        headers,
    });

    // Un 401 permite intentar renovar la sesión una sola vez.
    if (
        response.status === 401 &&
        retryOnUnauthorized &&
        !reintento &&
        !esRutaAutenticacion(path) &&
        renovarSesionActual
    ) {
        const renovacionExitosa = await renovarSesionActual();

        if (renovacionExitosa) {
            return ejecutarPeticion(path, options, true);
        }
    }

    return response;
}

export async function apiRequest(path, options = {}) {
    const response = await ejecutarPeticion(path, options);

    // HTTP 204 no tiene contenido.
    if (response.status === 204) {
        if (!response.ok) {
            throw new Error(`Error HTTP ${response.status}`);
        }

        return null;
    }

    const contentType = response.headers.get('content-type');

    const data = contentType?.includes('application/json')
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const mensaje =
            typeof data === 'string'
                ? data
                : data.message ||
                  data.mensaje ||
                  `Error HTTP ${response.status}`;

        const error = new Error(mensaje);
        error.status = response.status;

        throw error;
    }

    return data;
}
