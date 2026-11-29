
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ rolesPermitidos = [], children }) {
  const { usuario, autenticado } = useAuth();

  if (!autenticado || !usuario) {
    return <Navigate to="/login" replace />;
  }

  const rolUsuario = Number(usuario.idRol);

  if (
    !Number.isInteger(rolUsuario) ||
    !rolesPermitidos.includes(rolUsuario)
  ) {
    return <Navigate to="/" replace />;
  }

  return children;
}
