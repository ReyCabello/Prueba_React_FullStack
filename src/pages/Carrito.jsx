
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PriceTag } from '../components/atoms/PriceTag';
import { obtenerProductos } from '../services/productosApi.js';

export function Carrito() {
  const navigate = useNavigate();
  const [carrito, setCarrito] = useState(() => {
    try {
      const carritoGuardado = localStorage.getItem('carrito');
      return carritoGuardado ? JSON.parse(carritoGuardado) : [];
    } catch {
      return [];
    }
  });
  const [validandoStock, setValidandoStock] = useState(false);

  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(carrito));
  }, [carrito]);

  
const cambiarCantidad = async (id, cambio) => {
  if (validandoStock) return;
  if (cambio > 0) {
    const productoCarrito = carrito.find(
      (item) => String(item.id) === String(id)
    );

    const cantidadActual = productoCarrito
      ? Number(productoCarrito.cantidad) || 0
      : 0;

    setValidandoStock(true);
    let stockDisponible;
    try {
      const productos = await obtenerProductos();
      const producto = productos.find(
        (item) => String(item.id) === String(id)
      );
      stockDisponible = producto ? Number(producto.stock) || 0 : 0;
    } catch (error) {
      alert(error.message || 'No se pudo verificar el stock actual.');
      setValidandoStock(false);
      return;
    }

    if (cantidadActual + cambio > stockDisponible) {
      alert(`No puedes agregar más unidades. Stock disponible: ${stockDisponible}.`);
      setValidandoStock(false);
      return;
    }
  }

  setCarrito((carritoActual) =>
    carritoActual
      .map((item) =>
        String(item.id) === String(id)
          ? { ...item, cantidad: Number(item.cantidad) + cambio }
          : item
      )
      .filter((item) => item.cantidad > 0)
  );
  if (cambio > 0) setValidandoStock(false);
};


  const eliminarProducto = (id) => {
    setCarrito((carritoActual) =>
      carritoActual.filter((item) => item.id !== id)
    );
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };



  
  const irAPagar = async () => {
    if (validandoStock) return;

    if (carrito.length === 0) {
      alert('Tu carrito está vacío. Agrega productos antes de continuar.');
      return;
    }

    setValidandoStock(true);
    let inventario;
    try {
      inventario = await obtenerProductos();
    } catch (error) {
      alert(error.message || 'No se pudo verificar el inventario.');
      setValidandoStock(false);
      return;
    }

    for (const item of carrito) {
      const producto = inventario.find(
        (p) => String(p.id) === String(item.id)
      );

      const stockDisponible = producto ? Number(producto.stock) || 0 : 0;

      if (!producto || Number(item.cantidad) > stockDisponible) {
        alert(`No hay existencias suficientes de ${item.name}. Stock disponible: ${stockDisponible}.`);
        setValidandoStock(false);
        return;
      }
    }

    navigate('/checkout');
    setValidandoStock(false);
  };


  const totalItems = carrito.reduce(
    (total, item) => total + item.cantidad,
    0
  );

  const totalPrice = carrito.reduce(
    (total, item) => total + item.price * item.cantidad,
    0
  );

  return (
    <main className="container py-5">
      <h1 className="text-center mb-4">
        Mi carrito de compras
      </h1>

      {carrito.length === 0 ? (
        <p className="text-center fs-5">
          Tu carrito está vacío.
        </p>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <p className="mb-0">
              Productos: {totalItems}
            </p>

            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={vaciarCarrito}
            >
              Vaciar carrito
            </button>
          </div>

          <div className="row g-3">
            {carrito.map((item) => (
              <div className="col-12" key={item.id}>
                <div className="card bg-dark text-light border-warning">
                  <div className="card-body">
                    <div className="row align-items-center g-3">
                      <div className="col-4 col-md-2 text-center">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="img-fluid rounded"
                          style={{
                            maxHeight: '150px',
                            objectFit: 'contain'
                          }}
                        />
                      </div>

                      <div className="col-8 col-md-4">
                        <h2 className="h5">{item.name}</h2>

                        <p className="mb-1">
                          Precio por unidad:
                        </p>
                        <PriceTag amount={item.price} />
                      </div>

                      <div className="col-6 col-md-3">
                        <p className="mb-2">Cantidad</p>

                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            className="btn btn-outline-light btn-sm"
                            onClick={() =>
                              cambiarCantidad(item.id, -1)
                            }
                            aria-label={`Disminuir cantidad de ${item.name}`}
                          >
                            −
                          </button>

                          <span>{item.cantidad}</span>

                          <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() =>
                              cambiarCantidad(item.id, 1)
                            }
                            disabled={validandoStock}
                            aria-label={`Aumentar cantidad de ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <p className="mb-1">Subtotal</p>

                        <PriceTag
                          amount={item.price * item.cantidad}
                        />

                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm mt-2"
                          onClick={() =>
                            eliminarProducto(item.id)
                          }
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card bg-dark text-light border-warning mt-4">
            <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
              <h2 className="h5 mb-0">Total de la compra</h2>
              <PriceTag amount={totalPrice} />
            </div>
          </div>
          <div className="d-flex justify-content-end mt-3">
            <button
              type="button"
              className="btn btn-success btn-lg"
              onClick={irAPagar}
              disabled={validandoStock}
            >
              {validandoStock ? 'Verificando stock...' : 'Ir a pagar'}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
