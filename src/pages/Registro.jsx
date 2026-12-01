
import { Link, useNavigate } from 'react-router-dom';
import { FormularioRegistro } from '../components/organisms/FormularioRegistro';
import './Registro.css';

export function Registro() {
    const navigate = useNavigate();

    return (
        <main className="registro-page container-fluid py-5">
            <div className="row justify-content-center">
                <div className="col-12 col-sm-10 col-md-7 col-lg-5 col-xl-4">
                    <section className="registro-card">

                        <h1 className="registro-title text-center">
                            Crear una cuenta
                        </h1>

                        <p className="registro-subtitle text-center">
                            ¡Únete a la aventura de Mitos y Leyendas!
                        </p>

                        <FormularioRegistro
                            onRegistroExitoso={() => {
                                setTimeout(() => navigate('/login'), 1200);
                            }}
                        />

                        <p className="text-center mt-4 mb-0">
                            ¿Ya tienes cuenta?{' '}
                            <Link className="registro-link" to="/login">
                                Inicia sesión
                            </Link>
                        </p>

                    </section>
                </div>
            </div>
        </main>
    );
}
