
import { apiRequest } from './api';

export async function obtenerPedidos() {
    return apiRequest('/api/v1/pedidos');
}

export async function obtenerPedidoPorId(id) {
    return apiRequest(`/api/v1/pedidos/${id}`);
}

export async function obtenerMetodosPago() {
    return apiRequest('/api/v1/metodos-pago');
}

export async function obtenerMetodosEnvio() {
    return apiRequest('/api/v1/metodos-envio');
}

export async function actualizarEstadoPedido(idPedido, idEstado) {
    return apiRequest(`/api/v1/pedidos/${idPedido}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ idEstado })
    });
}
