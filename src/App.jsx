
import { Routes, Route } from 'react-router-dom';
import './App.css';

import { AuthProvider } from './context/AuthContext';

import { Header } from './components/organisms/Header';
import { Footer } from './components/organisms/Footer';

import { Login } from './pages/Login';
import { Registro } from './pages/Registro';
import { Productos } from './pages/Productos';
import { Carrito } from './pages/Carrito';
import { Checkout } from './pages/Checkout.jsx';
import { Inventario } from './pages/Inventario';
import { Ordenes } from './pages/Ordenes';
import { Nosotros } from './pages/Nosotros.jsx';
import { Noticias } from './pages/Noticias.jsx';
import { Contacto } from './pages/Contacto.jsx';
import { Inicio } from './pages/Inicio';

import { ProtectedRoute } from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <AuthProvider>
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/noticias" element={<Noticias />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/login" element={<Login />} />

          {/* Ruta exclusiva para administrador */}
          <Route
            path="/inventario"
            element={
              <ProtectedRoute rolesPermitidos={[1]}>
                <Inventario />
              </ProtectedRoute>
            }
          />

          {/* Ruta para administrador y vendedor */}
          <Route
            path="/ordenes"
            element={
              <ProtectedRoute rolesPermitidos={[1, 3]}>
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
