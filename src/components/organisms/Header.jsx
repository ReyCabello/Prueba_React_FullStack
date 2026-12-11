
import { IdentidadTienda } from '../molecules/IdentidadTienda';
import { MenuNavegacion } from '../molecules/MenuNavegacion';
import { IconButton } from '../atoms/IconoButton.jsx';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Header() {
  const navegar = useNavigate();

  const { autenticado, cerrarSesion, usuario } = useAuth();

  const handleCerrarSesion = (e) => {
    if (e) e.preventDefault();

    cerrarSesion();
    navegar('/login');
  };

  return (
    <header
      className="container-fluid py-3"
      style={{ backgroundColor: '#242424' }}
    >
      <div className="container-fluid">
        <div className="d-flex justify-content-start align-items-center">
          <IdentidadTienda />
        </div>

        <div className="d-flex flex-column flex-md-row justify-content-center align-items-center mt-3">
          <MenuNavegacion
            estaAutenticado={autenticado}
            onCerrarSesion={handleCerrarSesion}
          />

          {(!usuario || Number(usuario.idRol) === 2) && <div className="d-flex align-items-center gap-3 mt-3 mt-md-0 ms-md-4">
            <IconButton
              onClick={() => navegar('/carrito')}
              className="text-white fs-4"
              aria-label="Carrito de compras"
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                padding: 0,
              }}
            >
              🛒
            </IconButton>
          </div>}
        </div>
      </div>
    </header>
  );
}
