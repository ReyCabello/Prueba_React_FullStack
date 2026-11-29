
const API_URL = import.meta.env.VITE_API_URL;

export async function apiRequest(path, options = {}) {
    const token = sessionStorage.getItem('accessToken');

    const headers = {
        ...(options.body instanceof FormData
        ? {}
        : { 'Content-Type': 'application/json' }),
        ...options.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    const contentType = response.headers.get('content-type');

    const data = contentType?.includes('application/json')
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const mensaje =
        typeof data === 'string'
            ? data
            : data.message || data.mensaje || `Error HTTP ${response.status}`;

        throw new Error(mensaje);
    }

    return data;
}
