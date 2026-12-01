
import { useState } from 'react';
import { FormField } from '../molecules/FormField';
import Boton from '../atoms/Button';
import { registrarUsuario } from '../../services/autenticacionService';
import '../../pages/Registro.css';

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

export function FormularioRegistro({ onRegistroExitoso }) {
    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const nuevosErrores = {
            nombre: nombre.trim() ? '' : 'El nombre es obligatorio.',
            correo: validarCorreo(correo),
            contrasena: contrasena.trim()
                ? ''
                : 'La contraseña es obligatoria.',
            confirmacion:
                confirmacion !== contrasena
                    ? 'Las contraseñas no coinciden.'
                    : '',
        };

        setErrores(nuevosErrores);
        setMensaje('');

        if (Object.values(nuevosErrores).some(Boolean)) return;

        setCargando(true);

        try {
            await registrarUsuario({
                nombre: nombre.trim(),
                email: correo.trim().toLowerCase(),
                password: contrasena,
            });

            setMensaje('¡Cuenta creada correctamente!');
            onRegistroExitoso?.();
        } catch (error) {
            setMensaje(
                error.message || 'No fue posible crear la cuenta.'
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
                <FormField
                    label="Nombre"
                    id="registro-nombre"
                    name="nombre"
                    placeholder="Ingresa tu nombre"
                    autoComplete="name"
                    value={nombre}
                    maxLength={80}
                    required
                    onChange={(e) => {
                        setNombre(e.target.value);
                        setErrores(prev => ({ ...prev, nombre: '' }));
                        setMensaje('');
                    }}
                />
                {errores.nombre && (
                    <p className="registro-error" role="alert">
                        {errores.nombre}
                    </p>
                )}
            </div>

            <div className="mb-3">
                <FormField
                    label="Correo electrónico"
                    id="registro-email"
                    name="email"
                    type="email"
                    placeholder="Ingresa tu correo"
                    autoComplete="email"
                    value={correo}
                    maxLength={100}
                    required
                    onChange={(e) => {
                        setCorreo(e.target.value);
                        setErrores(prev => ({ ...prev, correo: '' }));
                        setMensaje('');
                    }}
                />
                {errores.correo && (
                    <p className="registro-error" role="alert">
                        {errores.correo}
                    </p>
                )}
            </div>

            <div className="mb-3">
                <FormField
                    label="Contraseña"
                    id="registro-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Ingresa tu contraseña"
                    value={contrasena}
                    required
                    onChange={(e) => {
                        setContrasena(e.target.value);
                        setErrores(prev => ({ ...prev, contrasena: '' }));
                        setMensaje('');
                    }}
                />
                {errores.contrasena && (
                    <p className="registro-error" role="alert">
                        {errores.contrasena}
                    </p>
                )}
            </div>

            <div className="mb-4">
                <FormField
                    label="Confirmar contraseña"
                    id="registro-confirmacion"
                    name="confirmacion"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repite tu contraseña"
                    value={confirmacion}
                    required
                    onChange={(e) => {
                        setConfirmacion(e.target.value);
                        setErrores(prev => ({ ...prev, confirmacion: '' }));
                        setMensaje('');
                    }}
                />
                {errores.confirmacion && (
                    <p className="registro-error" role="alert">
                        {errores.confirmacion}
                    </p>
                )}
            </div>

            <div className="d-grid">
                <Boton
                    texto={cargando ? 'CREANDO CUENTA...' : 'CREAR CUENTA'}
                    tipo="submit"
                    variante="dark"
                    disabled={cargando}
                />
            </div>

            {mensaje && (
                <p
                    className="registro-success mt-3"
                    role="status"
                    aria-live="polite"
                >
                    {mensaje}
                </p>
            )}
        </form>
    );
}
