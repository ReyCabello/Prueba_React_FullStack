
import { useState } from 'react';
import { FormField } from '../molecules/FormField';
import Boton from '../atoms/Button';
import { useAuth } from '../../context/AuthContext';

function validarCorreo(correo) {
    const valor = correo.trim().toLowerCase();

    if (!valor) return 'El correo electrónico es obligatorio.';

    if (valor.length > 100) {
        return 'El correo no puede superar los 100 caracteres.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
        return 'Ingresa un correo electrónico válido.';
    }

    return '';
}

export function FormularioLogin({ onLoginExitoso }) {
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');

    const { iniciarSesion, cargando } = useAuth();

    const handleSubmit = async (event) => {
        event.preventDefault();

        const nuevosErrores = {
            correo: validarCorreo(correo),
            contrasena: contrasena.trim()
                ? ''
                : 'La contraseña es obligatoria.',
        };

        setErrores(nuevosErrores);
        setMensaje('');

        if (Object.values(nuevosErrores).some(Boolean)) return;

        try {
            const resultado = await iniciarSesion(
                correo.trim().toLowerCase(),
                contrasena
            );

            if (!resultado.ok) {
                setMensaje(resultado.mensaje);
                return;
            }

            onLoginExitoso?.(resultado.usuario);
        } catch (error) {
            setMensaje(error.message || 'No fue posible iniciar sesión.');
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
                <FormField
                    label="Correo electrónico"
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="Ingresa tu correo"
                    autoComplete="email"
                    value={correo}
                    maxLength={100}
                    required
                    onChange={(event) => {
                        setCorreo(event.target.value);
                        setErrores(prev => ({ ...prev, correo: '' }));
                        setMensaje('');
                    }}
                />

                {errores.correo && (
                    <p className="login-error" role="alert">
                        {errores.correo}
                    </p>
                )}
            </div>

            <div className="mb-3">
                <FormField
                    label="Contraseña"
                    id="login-password"
                    name="password"
                    type="password"
                    placeholder="Ingresa tu contraseña"
                    autoComplete="current-password"
                    value={contrasena}
                    required
                    onChange={(event) => {
                        setContrasena(event.target.value);
                        setErrores(prev => ({ ...prev, contrasena: '' }));
                        setMensaje('');
                    }}
                />

                {errores.contrasena && (
                    <p className="login-error" role="alert">
                        {errores.contrasena}
                    </p>
                )}
            </div>

            <div className="text-end mb-4">
                <a className="login-link" href="#recuperar">
                    ¿Olvidaste tu contraseña?
                </a>
            </div>

            <div className="d-grid">
                <Boton
                    texto={cargando ? 'INGRESANDO...' : 'ENTRAR A LA AVENTURA'}
                    tipo="submit"
                    variante="dark"
                    disabled={cargando}
                />
            </div>

            {mensaje && (
                <p className="login-error mt-3" role="alert">
                    {mensaje}
                </p>
            )}
        </form>
    );
}
