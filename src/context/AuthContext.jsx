
import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef,
} from 'react';

import {
    iniciarSesion as solicitarLogin,
} from '../services/autenticacionService';

import {
    configurarAutenticacion,
} from '../services/api';

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL;

// Obtiene la fecha de expiración del JWT.
function obtenerExpiracionToken(token) {
    try {
        if (!token) return null;

        const partes = token.split('.');

        if (partes.length !== 3) return null;

        const payload = partes[1]
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const datos = JSON.parse(atob(payload));

        if (typeof datos.exp !== 'number') return null;

        return datos.exp * 1000;
    } catch {
        return null;
    }
}

// Limpia la sesión almacenada.
function limpiarSesionStorage() {
    sessionStorage.removeItem('usuarioActual');
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
}

// Recupera la sesión al cargar la aplicación.
function obtenerSesionInicial() {
    try {
        const usuario = JSON.parse(
            sessionStorage.getItem('usuarioActual') || 'null'
        );

        const accessToken = sessionStorage.getItem('accessToken');
        const refreshToken = sessionStorage.getItem('refreshToken');

        if (!usuario || !refreshToken) {
            limpiarSesionStorage();

            return {
                usuario: null,
                accessToken: null,
                refreshToken: null,
            };
        }

        return {
            usuario,
            accessToken,
            refreshToken,
        };
    } catch {
        limpiarSesionStorage();

        return {
            usuario: null,
            accessToken: null,
            refreshToken: null,
        };
    }
}

export function AuthProvider({ children }) {
    const [sesionInicial] = useState(obtenerSesionInicial);

    const [usuario, setUsuario] = useState(sesionInicial.usuario);
    const [accessToken, setAccessToken] = useState(
        sesionInicial.accessToken
    );
    const [refreshToken, setRefreshToken] = useState(
        sesionInicial.refreshToken
    );

    const [cargando, setCargando] = useState(false);

    // Evita renovaciones simultáneas.
    const renovacionEnCurso = useRef(null);

    // Evita cierres de sesión simultáneos.
    const cierreEnCurso = useRef(false);

    // Limpia los datos de sesión locales.
    const limpiarSesion = useCallback(() => {
        setUsuario(null);
        setAccessToken(null);
        setRefreshToken(null);

        limpiarSesionStorage();
    }, []);

    // Revoca el refresh token en el backend y cierra la sesión local.
    const cerrarSesion = useCallback(async () => {
        if (cierreEnCurso.current) return;

        cierreEnCurso.current = true;

        const tokenActual = sessionStorage.getItem('refreshToken');

        try {
            if (tokenActual) {
                await fetch(
                    `${API_URL}/api/v1/autenticacion/logout`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            refreshToken: tokenActual,
                        }),
                    }
                );
            }
        } catch {
            console.error(
                'No fue posible contactar al servidor para cerrar sesión.'
            );
        } finally {
            limpiarSesion();
            cierreEnCurso.current = false;
        }
    }, [limpiarSesion]);

    // Renueva los dos tokens utilizando el refresh token.
    const renovarSesion = useCallback(async () => {
        if (renovacionEnCurso.current) {
            return renovacionEnCurso.current;
        }

        const tokenActual = sessionStorage.getItem('refreshToken');

        if (!tokenActual) {
            limpiarSesion();
            return false;
        }

        renovacionEnCurso.current = (async () => {
            try {
                const respuesta = await fetch(
                    `${API_URL}/api/v1/autenticacion/refresh`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            refreshToken: tokenActual,
                        }),
                    }
                );

                if (!respuesta.ok) {
                    if (
                        respuesta.status === 400 ||
                        respuesta.status === 401
                    ) {
                        limpiarSesion();
                    }

                    return false;
                }

                const datos = await respuesta.json();

                if (
                    !datos.accessToken ||
                    !datos.refreshToken ||
                    !datos.usuario
                ) {
                    limpiarSesion();
                    return false;
                }

                const expiracion = obtenerExpiracionToken(
                    datos.accessToken
                );

                if (!expiracion || Date.now() >= expiracion) {
                    limpiarSesion();
                    return false;
                }

                // Guarda ambos tokens nuevos.
                sessionStorage.setItem(
                    'accessToken',
                    datos.accessToken
                );

                sessionStorage.setItem(
                    'refreshToken',
                    datos.refreshToken
                );

                sessionStorage.setItem(
                    'usuarioActual',
                    JSON.stringify(datos.usuario)
                );

                setAccessToken(datos.accessToken);
                setRefreshToken(datos.refreshToken);
                setUsuario(datos.usuario);

                return true;
            } catch (error) {
                console.error(
                    'Error al renovar la sesión:',
                    error
                );

                return false;
            } finally {
                renovacionEnCurso.current = null;
            }
        })();

        return renovacionEnCurso.current;
    }, [limpiarSesion]);

    // Conecta la renovación con api.js.
    useEffect(() => {
        return configurarAutenticacion(renovarSesion);
    }, [renovarSesion]);

    // Programa la renovación automática antes del vencimiento.
    useEffect(() => {
        if (!usuario || !refreshToken) return;

        const expiracion = obtenerExpiracionToken(accessToken);

        const tiempoRestante = expiracion
            ? expiracion - Date.now() - 60000
            : 0;

        let temporizador;
        let cancelado = false;

        if (tiempoRestante <= 0) {
            renovarSesion().then((resultado) => {
                if (
                    !resultado &&
                    !cancelado &&
                    sessionStorage.getItem('refreshToken')
                ) {
                    temporizador = setTimeout(() => {
                        renovarSesion();
                    }, 30000);
                }
            });

            return () => {
                cancelado = true;
                clearTimeout(temporizador);
            };
        }

        temporizador = setTimeout(() => {
            renovarSesion();
        }, tiempoRestante);

        return () => clearTimeout(temporizador);
    }, [
        accessToken,
        refreshToken,
        usuario,
        renovarSesion,
    ]);

    // Inicio de sesión.
    const iniciarSesion = async (email, password) => {
        setCargando(true);

        try {
            const respuesta = await solicitarLogin(email, password);

            const nuevoUsuario = respuesta.usuario;
            const nuevoAccessToken = respuesta.accessToken;
            const nuevoRefreshToken = respuesta.refreshToken;

            if (
                !nuevoUsuario ||
                !nuevoAccessToken ||
                !nuevoRefreshToken
            ) {
                throw new Error(
                    'La respuesta del servidor no contiene los datos esperados.'
                );
            }

            const expiracion = obtenerExpiracionToken(
                nuevoAccessToken
            );

            if (!expiracion || Date.now() >= expiracion) {
                throw new Error(
                    'El servidor entregó un token inválido o vencido.'
                );
            }

            setUsuario(nuevoUsuario);
            setAccessToken(nuevoAccessToken);
            setRefreshToken(nuevoRefreshToken);

            sessionStorage.setItem(
                'usuarioActual',
                JSON.stringify(nuevoUsuario)
            );

            sessionStorage.setItem(
                'accessToken',
                nuevoAccessToken
            );

            sessionStorage.setItem(
                'refreshToken',
                nuevoRefreshToken
            );

            return {
                ok: true,
                usuario: nuevoUsuario,
            };
        } catch (error) {
            return {
                ok: false,
                mensaje: error.message ||
                    'No fue posible iniciar sesión.',
            };
        } finally {
            setCargando(false);
        }
    };

    const autenticado = Boolean(usuario && accessToken);

    return (
        <AuthContext.Provider
            value={{
                usuario,
                accessToken,
                refreshToken,
                autenticado,
                cargando,
                iniciarSesion,
                cerrarSesion,
                renovarSesion,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error(
            'useAuth debe utilizarse dentro de AuthProvider'
        );
    }

    return contexto;
}
