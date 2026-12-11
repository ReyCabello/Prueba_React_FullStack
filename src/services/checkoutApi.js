import { apiRequest } from './api.js';

async function consultarLista(endpoint, campoId, nombreRecurso) {
  let datos;
  try {
    datos = await apiRequest(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (error instanceof TypeError && error.status === undefined) {
      throw new Error(`No se pudo conectar con el servicio de ${nombreRecurso}.`, {
        cause: error,
      });
    }

    throw error;
  }

  if (!Array.isArray(datos)) {
    throw new Error(`La respuesta de ${nombreRecurso} no es una lista.`);
  }

  const idsEncontrados = new Set();

  return datos.map((metodo, indice) => {
    if (
      metodo === null ||
      typeof metodo !== 'object' ||
      Array.isArray(metodo) ||
      !Number.isInteger(metodo[campoId]) ||
      typeof metodo.nombre !== 'string' ||
      metodo.nombre.trim() === '' ||
      idsEncontrados.has(metodo[campoId])
    ) {
      throw new Error(
        `El método recibido en la posición ${indice} de ${nombreRecurso} no tiene el formato esperado.`,
      );
    }

    idsEncontrados.add(metodo[campoId]);

    return {
      value: String(metodo[campoId]),
      label: metodo.nombre,
    };
  });
}

export function obtenerMetodosPago() {
    return consultarLista('/api/v1/metodos-pago', 'idMetodoPago', 'métodos de pago');
}

export function obtenerMetodosEnvio() {
    return consultarLista('/api/v1/metodos-envio', 'idMetodoEnvio', 'métodos de envío');
}

export function crearPedido(datosPedido) {
    return apiRequest('/api/v1/pedidos', {
        method: 'POST',
        body: JSON.stringify(datosPedido),
    });
}

export function construirDatosPedido({
  idMetodoPago,
  idMetodoEnvio,
  idDireccionEnvio,
  requiereDireccion = true,
  carrito,
}) {
  const idPago = Number(idMetodoPago);
  const idEnvio = Number(idMetodoEnvio);

  if (
    !Number.isInteger(idPago) ||
    idPago <= 0 ||
    !Number.isInteger(idEnvio) ||
    idEnvio <= 0
  ) {
    throw new Error('Selecciona un método de pago y uno de envío válidos.');
  }

  if (!Array.isArray(carrito) || carrito.length === 0) {
    throw new Error('El carrito debe contener al menos un producto.');
  }

  const detalles = carrito.map((item) => {
    const idProducto = Number(item.id);
    const cantidad = Number(item.cantidad);

    if (
      !Number.isInteger(idProducto) ||
      idProducto <= 0 ||
      !Number.isInteger(cantidad) ||
      cantidad <= 0
    ) {
      throw new Error('El carrito contiene productos o cantidades inválidas.');
    }

    return { idProducto, cantidad };
  });

  if (new Set(detalles.map((detalle) => detalle.idProducto)).size !== detalles.length) {
    throw new Error('El carrito contiene productos duplicados.');
  }

  let direccion = null;

  if (requiereDireccion) {
    direccion = Number(idDireccionEnvio);

    if (!Number.isInteger(direccion) || direccion <= 0) {
      throw new Error('Se requiere una dirección registrada para el despacho.');
    }
  }

  return {
    idMetodoPago: idPago,
    idMetodoEnvio: idEnvio,
    idDireccionEnvio: direccion,
    detalles,
  };
}
