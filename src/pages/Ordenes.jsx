
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    actualizarEstadoPedido,
    obtenerPedidos,
    obtenerPedidoPorId,
    obtenerMetodosPago,
    obtenerMetodosEnvio,
} from '../services/pedidosService';

const formatoPrecio = (precio) =>
    Number(precio || 0).toLocaleString('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0,
    });

const formatoFecha = (fecha) => {
    if (!fecha) return 'Sin fecha';

    const fechaValida = new Date(fecha);

    if (Number.isNaN(fechaValida.getTime())) return fecha;

    return fechaValida.toLocaleString('es-CL');
};

export function Ordenes() {
    const { usuario } = useAuth();
    const [actualizando, setActualizando] = useState(false);
    const [ordenes, setOrdenes] = useState([]);
    const [metodosPago, setMetodosPago] = useState([]);
    const [metodosEnvio, setMetodosEnvio] = useState([]);
    const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

    const [cargando, setCargando] = useState(true);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let componenteActivo = true;

        async function cargarDatos() {
        try {
            setCargando(true);
            setError('');

            const [pedidos, pagos, envios] = await Promise.allSettled([
            obtenerPedidos(),
            obtenerMetodosPago(),
            obtenerMetodosEnvio(),
            ]);

            if (pedidos.status === 'rejected') {
            throw pedidos.reason;
            }

            if (componenteActivo) {
            setOrdenes(
                Array.isArray(pedidos.value) ? pedidos.value : []
            );

            setMetodosPago(
                pagos.status === 'fulfilled' && Array.isArray(pagos.value)
                ? pagos.value
                : []
            );

            setMetodosEnvio(
                envios.status === 'fulfilled' && Array.isArray(envios.value)
                ? envios.value
                : []
            );
            }
        } catch (err) {
            if (componenteActivo) {
            setError(err.message || 'No fue posible cargar las órdenes.');
            }
        } finally {
            if (componenteActivo) setCargando(false);
        }
        }

        cargarDatos();

        return () => {
        componenteActivo = false;
        };
    }, []);

    const obtenerNombrePago = (id) => {
        const metodo = metodosPago.find(
        (item) => Number(item.idMetodoPago) === Number(id)
        );

        return metodo?.nombre || `Método #${id}`;
    };

    const obtenerNombreEnvio = (id) => {
        const metodo = metodosEnvio.find(
        (item) => Number(item.idMetodoEnvio) === Number(id)
        );

        return metodo?.nombre || `Método #${id}`;
    };

    async function verDetalle(idPedido) {
        try {
        setCargandoDetalle(true);
        setError('');

        const pedido = await obtenerPedidoPorId(idPedido);
        setOrdenSeleccionada(pedido);
        } catch (err) {
        setError(err.message || 'No fue posible cargar el detalle.');
        } finally {
        setCargandoDetalle(false);
        }
    }

    async function cambiarEstado(idEstado) {
        if (actualizando) return;
        setActualizando(true);
        setError('');
        try {
            const pedido = await actualizarEstadoPedido(ordenSeleccionada.idPedido, idEstado);
            setOrdenSeleccionada(pedido);
            setOrdenes(prev => prev.map(o => o.idPedido === pedido.idPedido ? pedido : o));
        } catch (err) {
            setError(err.message);
        } finally {
            setActualizando(false);
        }
    }
    const transiciones = { 1: [2, 6], 2: [3, 6], 3: [4, 6], 4: [5] };
    const nombres = { 2: 'Confirmar', 3: 'Preparar', 4: 'Enviar', 5: 'Entregar', 6: 'Cancelar' };
    return (
        <div className="container my-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 p-3 bg-dark text-white rounded border border-secondary shadow-sm">
            <div>
            <h2 className="text-warning mb-1">Gestión de Órdenes</h2>
            <p className="text-light mb-0">
                Consulta los pedidos registrados en la tienda.
            </p>
            </div>

            <span className="badge bg-secondary fs-6 mt-2">
            Panel de pedidos
            </span>
        </div>

        {error && (
            <div className="alert alert-danger" role="alert">
            {error}
            </div>
        )}

        {cargando ? (
            <div className="text-center text-light py-5">
            <div className="spinner-border text-warning" role="status">
                <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="mt-3">Cargando órdenes...</p>
            </div>
        ) : ordenSeleccionada ? (
            <div className="card bg-dark text-white border-secondary shadow-sm">
            <div className="card-body p-3 p-md-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="text-warning">
                    Pedido #{ordenSeleccionada.idPedido}
                    </h4>
                    <p className="text-secondary mb-0">
                    Detalle del pedido
                    </p>
                </div>

                <span className="badge bg-info fs-6">
                    {ordenSeleccionada.nombreEstado || 'Estado no disponible'}
                </span>
                </div>

                {Number(usuario?.idRol) === 1 && (
                    <div className="mb-3 d-flex gap-2 flex-wrap">
                        {(transiciones[ordenSeleccionada.idEstado] || []).map(id => (
                            <button key={id} type="button" disabled={actualizando}
                                className="btn btn-outline-warning"
                                onClick={() => { if (id !== 6 || window.confirm('¿Cancelar pedido?')) cambiarEstado(id); }}>
                                {nombres[id]}
                            </button>
                        ))}
                    </div>
                )}
                <div className="row mb-4">
                <div className="col-md-6 mb-3">
                    <strong>Cliente:</strong>
                    <p>{ordenSeleccionada.nombreCliente || 'No disponible'}</p>
                </div>

                <div className="col-md-6 mb-3">
                    <strong>Fecha:</strong>
                    <p>{formatoFecha(ordenSeleccionada.fecha)}</p>
                </div>

                <div className="col-md-6 mb-3">
                    <strong>Método de pago:</strong>
                    <p>
                    {obtenerNombrePago(ordenSeleccionada.idMetodoPago)}
                    </p>
                </div>

                <div className="col-md-6 mb-3">
                    <strong>Método de envío:</strong>
                    <p>
                    {obtenerNombreEnvio(ordenSeleccionada.idMetodoEnvio)}
                    </p>
                </div>
                </div>

                <h5 className="text-warning mb-3">
                Productos del pedido
                </h5>

                <div className="table-responsive">
                <table className="table table-dark table-striped align-middle">
                    <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Precio unitario</th>
                        <th>Subtotal</th>
                    </tr>
                    </thead>

                    <tbody>
                    {(ordenSeleccionada.detalles || []).map((detalle) => (
                        <tr key={detalle.idDetalle}>
                        <td>{detalle.nombreProducto || 'No disponible'}</td>
                        <td>{detalle.cantidad}</td>
                        <td>{formatoPrecio(detalle.precioUnitario)}</td>
                        <td>
                            {formatoPrecio(
                            Number(detalle.precioUnitario) *
                            Number(detalle.cantidad)
                            )}
                        </td>
                        </tr>
                    ))}

                    {(!ordenSeleccionada.detalles ||
                        ordenSeleccionada.detalles.length === 0) && (
                        <tr>
                        <td colSpan="4" className="text-center text-secondary">
                            Este pedido no contiene detalles.
                        </td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </div>

                <div className="text-end mt-4">
                <h4 className="text-success">
                    Total: {formatoPrecio(ordenSeleccionada.total)}
                </h4>
                </div>

                <button
                className="btn btn-outline-warning mt-3"
                onClick={() => setOrdenSeleccionada(null)}
                >
                Volver al listado
                </button>
            </div>
            </div>
        ) : (
            <div className="card bg-dark text-white border-secondary shadow-sm">
            <div className="card-body p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="text-warning mb-0">
                    Listado de pedidos
                </h5>

                <span className="badge bg-secondary">
                    Total: {ordenes.length}
                </span>
                </div>

                <div className="table-responsive">
                <table className="table table-dark table-hover align-middle">
                    <thead>
                    <tr>
                        <th>N.º Pedido</th>
                        <th>Cliente</th>
                        <th>Fecha</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Acción</th>
                    </tr>
                    </thead>

                    <tbody>
                    {ordenes.map((orden) => (
                        <tr key={orden.idPedido}>
                        <td className="fw-bold">#{orden.idPedido}</td>
                        <td>{orden.nombreCliente || 'No disponible'}</td>
                        <td>{formatoFecha(orden.fecha)}</td>
                        <td>{formatoPrecio(orden.total)}</td>
                        <td>
                            <span className="badge bg-info">
                            {orden.nombreEstado || 'No disponible'}
                            </span>
                        </td>
                        <td>
                            <button
                            className="btn btn-sm btn-outline-warning"
                            onClick={() => verDetalle(orden.idPedido)}
                            disabled={cargandoDetalle}
                            >
                            Ver detalle
                            </button>
                        </td>
                        </tr>
                    ))}

                    {ordenes.length === 0 && (
                        <tr>
                        <td colSpan="6" className="text-center text-secondary py-4">
                            No hay pedidos registrados.
                        </td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </div>
            </div>
            </div>
        )}
        </div>
    );
}

export default Ordenes;
