
import { Enlace } from '../atoms/Enlace';
import { useAuth } from '../../context/AuthContext';

export function MenuNavegacion({ estaAutenticado, onCerrarSesion }) {
  const { usuario } = useAuth();

  const rolUsuario = Number(usuario?.idRol);

  const esAdmin = rolUsuario === 1;
  const esVendedor = rolUsuario === 3;

  return (
    <nav aria-label="Navegación principal">
      <div className="d-flex flex-wrap justify-content-center align-items-center">

        {!esVendedor && <div className="mx-3">
          <Enlace texto="Inicio" destino="/" className="text-white text-decoration-none" />
        </div>}

        <div className="mx-3">
          <Enlace texto="Productos" destino="/productos" className="text-white text-decoration-none" />
        </div>

        {!esVendedor && (
          <>
            <div className="mx-3">
              <Enlace texto="Nosotros" destino="/nosotros" className="text-white text-decoration-none" />
            </div>

            <div className="mx-3">
              <Enlace texto="Noticias" destino="/noticias" className="text-white text-decoration-none" />
            </div>

            <div className="mx-3">
              <Enlace texto="Contacto" destino="/contacto" className="text-white text-decoration-none" />
            </div>
          </>
        )}

        {esAdmin && (
          <div className="mx-3">
            <Enlace
              texto="Inventario"
              destino="/inventario"
              className="text-warning fw-bold text-decoration-none"
            />
          </div>
        )}

        {esAdmin && (
          <div className="mx-3">
            <Enlace texto="Usuarios" destino="/usuarios" className="text-warning fw-bold text-decoration-none" />
          </div>
        )}

        {(esAdmin || esVendedor || rolUsuario === 2) && (
          <div className="mx-3">
            <Enlace
              texto={rolUsuario === 2 ? "Mis pedidos" : "Órdenes"}
              destino="/ordenes"
              className="text-warning fw-bold text-decoration-none"
            />
          </div>
        )}

        <div className="mx-3">
          {estaAutenticado ? (
            <Enlace
              texto="Cerrar Sesión"
              destino="/login"
              onClick={onCerrarSesion}
              className="text-danger fw-bold text-decoration-none"
            />
          ) : (
            <Enlace
              texto="Iniciar Sesión"
              destino="/login"
              className="text-white text-decoration-none"
            />
          )}
        </div>

      </div>
    </nav>
  );
}
