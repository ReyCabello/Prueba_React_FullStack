
import { Link, useNavigate } from 'react-router-dom';
import { FormularioLogin } from '../components/organisms/FormularioLogin';
import './Login.css';
import logoMitos from '../assets/logo-mitos.png';

export function Login() {
    const navigate = useNavigate();

    const manejarLoginExitoso = (usuario) => {
        const rol = Number(usuario.idRol);

        switch (rol) {
            case 1:
                navigate('/inventario');
                break;

            case 2:
                navigate('/productos');
                break;

            case 3:
                navigate('/ordenes');
                break;

            default:
                navigate('/login');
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

                        <FormularioLogin
                            onLoginExitoso={manejarLoginExitoso}
                        />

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
