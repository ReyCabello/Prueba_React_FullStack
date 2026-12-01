import { products as productosLocales } from '../data/Products.js';
import { apiRequest } from './api.js';

const IMAGEN_RESPALDO =
  'https://via.placeholder.com/150x210?text=Sin+Imagen';

function normalizarNombre(nombre) {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es');
}

function obtenerImagenSegura(nombre) {
  const nombreNormalizado = normalizarNombre(nombre);
  const coincidencias = productosLocales.filter(
    (producto) => normalizarNombre(producto.name) === nombreNormalizado,
  );

  return coincidencias.length === 1
    ? coincidencias[0].image
    : IMAGEN_RESPALDO;
}

function validarProductoApi(producto, indice) {
  if (
    producto === null ||
    typeof producto !== 'object' ||
    Array.isArray(producto) ||
    !Number.isInteger(producto.idProducto) ||
    typeof producto.nombre !== 'string' ||
    typeof producto.descripcion !== 'string' ||
    typeof producto.precio !== 'number' ||
    !Number.isFinite(producto.precio) ||
    typeof producto.stock !== 'number' ||
    !Number.isFinite(producto.stock) ||
    typeof producto.activo !== 'boolean'
  ) {
    throw new Error(
      `El producto recibido en la posición ${indice} no tiene el formato esperado.`,
    );
  }
}

function adaptarProducto(producto) {
  return {
    id: producto.idProducto,
    name: producto.nombre,
    description: producto.descripcion,
    price: producto.precio,
    image: obtenerImagenSegura(producto.nombre),
    stock: producto.stock,
  };
}

export async function obtenerProductos() {
  let productosApi;
  try {
    productosApi = await apiRequest('/productos', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (error instanceof TypeError && error.status === undefined) {
      throw new Error('No se pudo conectar con el servicio de productos.', {
        cause: error,
      });
    }

    throw error;
  }

  if (!Array.isArray(productosApi)) {
    throw new Error('La respuesta de productos no es una lista.');
  }

  productosApi.forEach(validarProductoApi);

  return productosApi
    .filter((producto) => producto.activo)
    .map(adaptarProducto);
}
