
import { useState, useEffect } from 'react';
import { ProductCard } from '../components/molecules/ProductCard';
import { useAuth } from '../context/AuthContext';
import { obtenerProductos } from '../services/productosApi.js';

export function Productos() {
  const { usuario } = useAuth();
  const puedeComprar = !usuario || Number(usuario.idRol) === 2;
  const [listaProductos, setListaProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [intentoCarga, setIntentoCarga] = useState(0);
  const [carrito, setCarrito] = useState(() => {
    try {
      const carritoGuardado = localStorage.getItem('carrito');
      return carritoGuardado ? JSON.parse(carritoGuardado) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let efectoActivo = true;

    const cargarProductos = async () => {
      setCargando(true);
      setErrorCarga('');

      try {
        const productos = await obtenerProductos();

        if (efectoActivo) setListaProductos(productos);
      } catch (error) {
        if (efectoActivo) {
          setErrorCarga(
            error instanceof Error
              ? error.message
              : 'No se pudieron cargar los productos.',
          );
        }
      } finally {
        if (efectoActivo) setCargando(false);
      }
    };

    cargarProductos();

    window.addEventListener('storage', cargarProductos);

    return () => {
      efectoActivo = false;
      window.removeEventListener('storage', cargarProductos);
    };
  }, [intentoCarga]);

  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(carrito));
  }, [carrito]);

  const agregarAlCarrito = (producto) => {
    const stockDisponible = Number(producto.stock) || 0;

    if (stockDisponible <= 0) return;

    setCarrito((carritoActual) => {
      const existe = carritoActual.find(
        (item) => String(item.id) === String(producto.id)
      );

      const cantidadEnCarrito = existe
        ? Number(existe.cantidad) || 0
        : 0;

      if (cantidadEnCarrito + 1 > stockDisponible) {
        alert(
          `No puedes agregar más unidades. El stock máximo disponible es ${stockDisponible}.`
        );
        return carritoActual;
      }

      if (existe) {
        return carritoActual.map((item) =>
          String(item.id) === String(producto.id)
            ? {
                ...item,
                cantidad: (Number(item.cantidad) || 0) + 1,
              }
            : item
        );
      }

      return [...carritoActual, { ...producto, cantidad: 1 }];
    });
  };

  const obtenerCantidadEnCarrito = (id) => {
    const item = carrito.find(
      (producto) => String(producto.id) === String(id)
    );

    return item ? Number(item.cantidad) || 0 : 0;
  };

  const totalItems = carrito.reduce(
    (acc, item) => acc + (Number(item.cantidad) || 0),
    0
  );

  const totalPrecio = carrito.reduce(
    (acc, item) =>
      acc +
      Number(item.price) * (Number(item.cantidad) || 0),
    0
  );

  return (
    <div className="productos-page container my-4">
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-dark text-white rounded border border-secondary shadow-sm">
        <h2 className="text-warning m-0">
          Catálogo de Cartas
        </h2>

        <div className="text-end">
          <span className="badge bg-secondary me-2 fs-6">
            Productos: {totalItems}
          </span>

          <span className="fs-5 fw-bold text-success">
            Total: ${totalPrecio.toLocaleString('es-CL')}
          </span>
        </div>
      </div>

      {cargando && (
        <p className="text-center text-white" role="status">
          Cargando productos...
        </p>
      )}

      {errorCarga && (
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">
            No se pudieron cargar los productos: {errorCarga}
          </p>
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={() => setIntentoCarga((intento) => intento + 1)}
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !errorCarga && listaProductos.length === 0 && (
        <p className="text-center text-white">
          No hay productos disponibles.
        </p>
      )}

      {!cargando && !errorCarga && listaProductos.length > 0 && (
        <div className="row g-4">
          {listaProductos.map((producto) => {
          const stockBase = Number(producto.stock) || 0;
          const enCarrito = obtenerCantidadEnCarrito(producto.id);
          const stockRestante = Math.max(
            0,
            stockBase - enCarrito
          );

          return (
            <div className="col-12 col-md-6 col-lg-3" key={producto.id}>
              <ProductCard
                image={producto.image}
                name={producto.name}
                description={producto.description}
                price={producto.price}
                stock={stockRestante}
                onAdd={puedeComprar ? () => agregarAlCarrito(producto) : undefined}
              />
            </div>
          );
          })}
        </div>
      )}
    </div>
  );
}

export default Productos;
