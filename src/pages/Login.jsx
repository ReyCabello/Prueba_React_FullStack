
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FormField } from '../components/molecules/FormField';
import Boton from '../components/atoms/Button';
import { useAuth } from '../context/AuthContext';
import './Login.css';
import logoMitos from '../assets/logo-mitos.png';

function validarCorreo(correo) {
    const valor = correo.trim().toLowerCase();

    if (!valor) {
        return 'El correo electrónico es obligatorio.';
    }

    if (valor.length > 100) {
        return 'El correo no puede superar los 100 caracteres.';
    }

    const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);

    if (!formatoValido) {
        return 'Ingresa un correo electrónico válido.';
    }

    return '';
}

function validarContrasena(contrasena) {
    if (!contrasena.trim()) {
        return 'La contraseña es obligatoria.';
    }

    return '';
}

export function Login() {
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');

    const navigate = useNavigate();

    const { iniciarSesion, cargando } = useAuth();

    const handleSubmit = async (event) => {
        event.preventDefault();

        const nuevosErrores = {
        correo: validarCorreo(correo),
        contrasena: validarContrasena(contrasena),
        };

        setErrores(nuevosErrores);
        setMensaje('');

        if (nuevosErrores.correo || nuevosErrores.contrasena) {
        return;
        }

        const resultado = await iniciarSesion(
        correo.trim().toLowerCase(),
        contrasena
        );

        if (!resultado.ok) {
        setMensaje(resultado.mensaje);
        return;
        }

        const rol = Number(resultado.usuario.idRol);

        switch (rol) {
        case 1:
            navigate('/inventario');
            break;

        case 2:
            navigate('/productos');
            break;

        case 3:
            navigate('/productos');
            break;

        default:
            setMensaje('El usuario no tiene un rol válido.');
            break;
        }
    };

    return (
        <main className="login-page container-fluid py-5">
        <div className="row justify-content-center align-items-center">
            <div className="col-12 col-sm-10 col-md-7 col-lg-5 col-xl-4">
            <section className="login-card">

                <div className="login-logo">
                <img
                    src={logoMitos}
                    alt="Mitos y Leyendas"
                    className="login-logo-img"
                />
                </div>

                <h1 className="login-title text-center">
                Iniciar sesión
                </h1>

                <p className="login-subtitle text-center">
                ¡Tu próxima aventura te espera!
                </p>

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
                        setErrores((prev) => ({
                        ...prev,
                        correo: '',
                        }));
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
                        setErrores((prev) => ({
                        ...prev,
                        contrasena: '',
                        }));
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

                <div className="login-divider">
                <span>¿Aún no tienes cuenta?</span>
                </div>

                <p className="text-center mb-0">
                <Link className="login-link" to="/registro">
                    Crear una cuenta
                </Link>
                </p>

            </section>
            </div>
        </div>
        </main>
    );
}
