
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import { AuthProvider, useAuth } from './context/AuthContext';

import { Header } from './components/organisms/Header';
import { Footer } from './components/organisms/Footer';

import { Login } from './pages/Login';
import { Registro } from './pages/Registro';
import { Productos } from './pages/Productos';
import { Carrito } from './pages/Carrito';
import { Checkout } from './pages/Checkout.jsx';
import { Inventario } from './pages/Inventario';
import { Usuarios } from './pages/Usuarios';
import { Ordenes } from './pages/Ordenes';
import { Nosotros } from './pages/Nosotros.jsx';
import { Noticias } from './pages/Noticias.jsx';
import { Contacto } from './pages/Contacto.jsx';
import { Inicio } from './pages/Inicio';

import { ProtectedRoute } from './components/ProtectedRoute.jsx';

function RutaPublica({ children, soloCompra = false }) {
  const { usuario } = useAuth();
  const rol = Number(usuario?.idRol);
  if (rol === 3 || (soloCompra && usuario && rol !== 2)) return <Navigate to="/productos" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<RutaPublica><Inicio /></RutaPublica>} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/nosotros" element={<RutaPublica><Nosotros /></RutaPublica>} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/carrito" element={<RutaPublica soloCompra><Carrito /></RutaPublica>} />
          <Route path="/noticias" element={<RutaPublica><Noticias /></RutaPublica>} />
          <Route path="/contacto" element={<RutaPublica><Contacto /></RutaPublica>} />
          <Route path="/login" element={<Login />} />

          {/* Ruta exclusiva para cliente */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute rolesPermitidos={[2]}>
                <Checkout />
              </ProtectedRoute>
            }
          />

          {/* Ruta exclusiva para administrador */}
          <Route
            path="/inventario"
            element={
              <ProtectedRoute rolesPermitidos={[1]}>
                <Inventario />
              </ProtectedRoute>
            }
          />

          <Route path="/usuarios" element={<ProtectedRoute rolesPermitidos={[1]}><Usuarios /></ProtectedRoute>} />

          {/* Ruta para administrador, cliente y vendedor */}
          <Route
            path="/ordenes"
            element={
              <ProtectedRoute rolesPermitidos={[1, 2, 3]}>
                <Ordenes />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      <Footer />
    </AuthProvider>
  );
}
