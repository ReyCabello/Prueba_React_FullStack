import { products as productosLocales } from '../data/Products.js';
import imagenEscila from '../assets/Escila.png';
import imagenZeus from '../assets/El gran zeus.webp';
import imagenRespaldo from '../assets/product-placeholder.svg';
import { obtenerProductos as consultarProductos } from './productosService.js';
import { obtenerImagenes } from './imagenesService.js';

const imagenesLocalesPorNombre = new Map([
  ['escila', imagenEscila],
  ['el gran zeus', imagenZeus],
]);

function normalizarNombre(nombre) {
  return nombre
    .replace(/Ã¡/g, 'a')
    .replace(/Ã©/g, 'e')
    .replace(/Ã­/g, 'i')
    .replace(/Ã³/g, 'o')
    .replace(/Ãº/g, 'u')
    .replace(/Ã±/g, 'n')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es');
}

function obtenerImagenSegura(nombre) {
  const nombreNormalizado = normalizarNombre(nombre);
  const imagenLocal = imagenesLocalesPorNombre.get(nombreNormalizado);

  if (imagenLocal) return imagenLocal;

  const coincidencias = productosLocales.filter(
    (producto) => normalizarNombre(producto.name) === nombreNormalizado,
  );

  return coincidencias.length === 1 ? coincidencias[0].image : imagenRespaldo;
}

function validarProductoApi(producto, indice) {
  if (
    producto === null ||
    typeof producto !== 'object' ||
    Array.isArray(producto) ||
    !Number.isInteger(producto.idProducto) ||
    typeof producto.nombre !== 'string' ||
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

function adaptarProducto(producto, imagenes) {
  const asociadas = imagenes.filter(img => Number(img.idProducto) === producto.idProducto);
  const principal = asociadas.find(img => img.principal) || asociadas[0];
  return {
    id: producto.idProducto,
    name: producto.nombre,
    description: producto.descripcion ?? '',
    price: producto.precio,
    image: principal?.url || obtenerImagenSegura(producto.nombre),
    stock: producto.stock,
  };
}

export async function obtenerProductos() {
  let productosApi;
  try {
    productosApi = await consultarProductos();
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

  const activos = productosApi.filter(producto => producto?.activo === true);
  activos.forEach(validarProductoApi);
  let imagenes = [];
  try {
    const respuesta = await obtenerImagenes();
    if (Array.isArray(respuesta)) imagenes = respuesta;
  } catch (error) {
    console.warn('No se pudieron cargar las imágenes del catálogo.', error);
  }

  return activos.map(producto => adaptarProducto(producto, imagenes));
}
