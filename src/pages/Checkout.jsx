import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartSummaryCard } from '../components/molecules/CartSummaryCard.jsx';
import { SelectFormField } from '../components/molecules/SelectFormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  construirDatosPedido,
  crearPedido,
  obtenerMetodosEnvio,
  obtenerMetodosPago,
} from '../services/checkoutApi.js';

function leerCarrito() {
  try {
    const carritoGuardado = localStorage.getItem('carrito');
    const carrito = carritoGuardado ? JSON.parse(carritoGuardado) : [];
    return Array.isArray(carrito) ? carrito : [];
  } catch {
    return [];
  }
}

export function Checkout() {
  const [carrito, setCarrito] = useState(leerCarrito);
  const { usuario, autenticado } = useAuth();
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodosEnvio, setMetodosEnvio] = useState([]);
  const [metodoPagoSeleccionado, setMetodoPagoSeleccionado] = useState('');
  const [metodoEnvioSeleccionado, setMetodoEnvioSeleccionado] = useState('');
  const [cargandoMetodos, setCargandoMetodos] = useState(true);
  const [errorMetodos, setErrorMetodos] = useState('');
  const [intentoCarga, setIntentoCarga] = useState(0);
  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [errorPedido, setErrorPedido] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const solicitudEnCurso = useRef(false);

  useEffect(() => {
    let vigente = true;

    async function cargarMetodos() {
      setCargandoMetodos(true);
      setErrorMetodos('');

      try {
        const [pagos, envios] = await Promise.all([
          obtenerMetodosPago(),
          obtenerMetodosEnvio(),
        ]);

        if (vigente) {
          setMetodosPago(pagos);
          setMetodosEnvio(envios);
        }
      } catch (error) {
        if (vigente) {
          setMetodosPago([]);
          setMetodosEnvio([]);
          setErrorMetodos(error.message || 'No se pudieron cargar los métodos.');
        }
      } finally {
        if (vigente) setCargandoMetodos(false);
      }
    }

    cargarMetodos();

    return () => {
      vigente = false;
    };
  }, [intentoCarga]);

  const totalItems = carrito.reduce(
    (total, item) => total + (Number(item.cantidad) || 0),
    0,
  );
  const totalPrice = carrito.reduce(
    (total, item) =>
      total + (Number(item.price) || 0) * (Number(item.cantidad) || 0),
    0,
  );

  async function confirmarPedido() {
    if (solicitudEnCurso.current) return;

    setErrorPedido('');
    setMensajeExito('');

    if (!autenticado) {
      setErrorPedido('Inicia sesión para confirmar tu pedido.');
      return;
    }

    const metodoEnvio = metodosEnvio.find(
      (metodo) => metodo.value === metodoEnvioSeleccionado,
    );
    if (!metodoEnvio || !metodoPagoSeleccionado) {
      setErrorPedido('Selecciona un método de pago y uno de envío.');
      return;
    }

    const nombreEnvio = metodoEnvio.label
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es');
    const esRetiro = nombreEnvio.includes('retiro');
    const esDespacho =
      nombreEnvio.includes('despacho') ||
      nombreEnvio.includes('domicilio') ||
      nombreEnvio.includes('envio');

    if (!esRetiro && !esDespacho) {
      setErrorPedido('No se reconoce el método de envío seleccionado.');
      return;
    }

    const direccionEnvio = esRetiro ? null : usuario?.idDireccion;

    if (esDespacho && (!Number.isInteger(Number(direccionEnvio)) || Number(direccionEnvio) <= 0)) {
      setErrorPedido('Tu usuario no tiene una dirección registrada para el despacho.');
      return;
    }

    solicitudEnCurso.current = true;
    setEnviandoPedido(true);

    try {
      const datosPedido = construirDatosPedido({
        idMetodoPago: metodoPagoSeleccionado,
        idMetodoEnvio: metodoEnvioSeleccionado,
        idDireccionEnvio: direccionEnvio,
        requiereDireccion: esDespacho,
        carrito,
      });

      await crearPedido(datosPedido);
      setCarrito([]);
      try {
        localStorage.removeItem('carrito');
        setMensajeExito('Pedido creado correctamente.');
      } catch {
        setMensajeExito(
          'Pedido creado correctamente, pero no se pudo limpiar el carrito guardado en este navegador.',
        );
      }
    } catch (error) {
      setErrorPedido(error.message || 'No se pudo confirmar el pedido. Inténtalo nuevamente.');
    } finally {
      solicitudEnCurso.current = false;
      setEnviandoPedido(false);
    }
  }

  return (
    <main className="container py-5">
      <h1 className="text-center mb-4">Checkout</h1>
      {errorPedido && (
        <div className="alert alert-danger" role="alert">
          {errorPedido}
        </div>
      )}
      {mensajeExito && (
        <div className="alert alert-success" role="status">
          {mensajeExito}
        </div>
      )}

      {carrito.length === 0 ? (
        <section className="card bg-dark text-light border-warning">
          <div className="card-body text-center">
            <p className="fs-5">Tu carrito está vacío.</p>
            <Link to="/productos" className="btn btn-warning">
              Volver a productos
            </Link>
          </div>
        </section>
      ) : (
        <div className="row g-4">
          <section className="col-12 col-lg-7">
            <div className="card bg-dark text-light border-warning h-100">
              <div className="card-body">
                <h2 className="h4 text-warning mb-3">Opciones de entrega y pago</h2>

                {cargandoMetodos && (
                  <div className="alert alert-info" role="status">
                    Cargando métodos de pago y envío…
                  </div>
                )}

                {errorMetodos && (
                  <div className="alert alert-danger" role="alert">
                    <p className="mb-2">{errorMetodos}</p>
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm"
                      onClick={() => setIntentoCarga((intento) => intento + 1)}
                    >
                      Reintentar
                    </button>
                  </div>
                )}

                <div className="mb-3">
                  <SelectFormField
                    id="metodo-pago"
                    label="Método de pago"
                    name="metodoPago"
                    options={metodosPago}
                    value={metodoPagoSeleccionado}
                    onChange={(event) => setMetodoPagoSeleccionado(event.target.value)}
                    disabled={cargandoMetodos || Boolean(errorMetodos) || metodosPago.length === 0}
                    required
                  />
                </div>
                <div className="mb-3">
                  <SelectFormField
                    id="metodo-envio"
                    label="Método de envío"
                    name="metodoEnvio"
                    options={metodosEnvio}
                    value={metodoEnvioSeleccionado}
                    onChange={(event) => setMetodoEnvioSeleccionado(event.target.value)}
                    disabled={cargandoMetodos || Boolean(errorMetodos) || metodosEnvio.length === 0}
                    required
                  />
                </div>

                <button
                  type="button"
                  className="btn btn-warning me-2"
                  onClick={confirmarPedido}
                  disabled={enviandoPedido || cargandoMetodos || Boolean(errorMetodos)}
                >
                  {enviandoPedido ? 'Procesando pedido...' : 'Confirmar pedido'}
                </button>
                <Link to="/carrito" className="btn btn-outline-light">
                  Volver al carrito
                </Link>
              </div>
            </div>
          </section>

          <aside className="col-12 col-lg-5">
            <CartSummaryCard
              totalItems={totalItems}
              totalPrice={totalPrice}
            />
            <h2 className="h5 text-warning mt-4">Productos</h2>
            <ul className="list-group">
              {carrito.map((item) => (
                <li
                  className="list-group-item bg-dark text-light border-secondary d-flex justify-content-between"
                  key={item.id}
                >
                  <span>{item.name} × {Number(item.cantidad) || 0}</span>
                  <span>
                    ${((Number(item.price) || 0) * (Number(item.cantidad) || 0)).toLocaleString('es-CL')}
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </main>
  );
}
