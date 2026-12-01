import { products as productosIniciales } from '../data/Products.js';

const CLAVE_PRODUCTOS = 'cartas_inventario';

function crearErrorDatosInvalidos(detalle) {
  return new Error(
    `No se pudieron cargar los productos de localStorage: ${detalle}`,
  );
}

function validarProducto(producto, indice, { permitirDescriptionAusente = false } = {}) {
  if (
    producto === null ||
    typeof producto !== 'object' ||
    Array.isArray(producto)
  ) {
    throw crearErrorDatosInvalidos(
      `el producto en la posición ${indice} no es un objeto.`,
    );
  }

  const camposObligatorios = [
    'id',
    'name',
    'price',
    'image',
    'stock',
  ];

  if (!permitirDescriptionAusente || Object.hasOwn(producto, 'description')) {
    camposObligatorios.push('description');
  }

  for (const campo of camposObligatorios) {
    if (!Object.hasOwn(producto, campo)) {
      throw crearErrorDatosInvalidos(
        `falta el campo obligatorio "${campo}" en la posición ${indice}.`,
      );
    }
  }

  const idValido =
    (typeof producto.id === 'string' && producto.id.trim() !== '') ||
    (typeof producto.id === 'number' && Number.isFinite(producto.id));

  if (
    !idValido ||
    typeof producto.name !== 'string' ||
    (Object.hasOwn(producto, 'description') &&
      typeof producto.description !== 'string') ||
    typeof producto.image !== 'string' ||
    typeof producto.price !== 'number' ||
    !Number.isFinite(producto.price) ||
    typeof producto.stock !== 'number' ||
    !Number.isFinite(producto.stock) ||
    (producto.rarity !== undefined && typeof producto.rarity !== 'string')
  ) {
    throw crearErrorDatosInvalidos(
      `hay campos con formato inválido en el producto de la posición ${indice}.`,
    );
  }
}

function validarListaProductos(lista) {
  if (!Array.isArray(lista)) {
    throw crearErrorDatosInvalidos('el contenido guardado no es una lista.');
  }

  lista.forEach((producto, indice) =>
    validarProducto(producto, indice, { permitirDescriptionAusente: true }),
  );
}

function guardarProductos(lista) {
  try {
    localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(lista));
  } catch (error) {
    throw new Error('No se pudo guardar la lista de productos en localStorage.', {
      cause: error,
    });
  }
}

function leerProductos() {
  let contenidoGuardado;

  try {
    contenidoGuardado = localStorage.getItem(CLAVE_PRODUCTOS);
  } catch (error) {
    throw new Error('No se pudo leer la lista de productos de localStorage.', {
      cause: error,
    });
  }

  if (contenidoGuardado === null) {
    guardarProductos(productosIniciales);
    return productosIniciales.map((producto) => ({ ...producto }));
  }

  let productosGuardados;

  try {
    productosGuardados = JSON.parse(contenidoGuardado);
  } catch (error) {
    throw new Error(
      'La lista de productos guardada en localStorage contiene JSON inválido.',
      { cause: error },
    );
  }

  validarListaProductos(productosGuardados);
  return productosGuardados;
}

export async function obtenerTodosProductos() {
  return leerProductos();
}

export async function obtenerProductoPorId(id) {
  const productos = leerProductos();

  return (
    productos.find((producto) => String(producto.id) === String(id)) ?? null
  );
}

export async function agregarProducto(producto) {
  validarProducto(producto, 'nuevo');

  const productos = leerProductos();
  const idExiste = productos.some(
    (actual) => String(actual.id) === String(producto.id),
  );

  if (idExiste) {
    throw new Error(`Ya existe un producto con el ID "${producto.id}".`);
  }

  const productosActualizados = [...productos, { ...producto }];
  guardarProductos(productosActualizados);

  return { ...producto };
}

export async function actualizarProducto(id, cambios) {
  if (
    cambios === null ||
    typeof cambios !== 'object' ||
    Array.isArray(cambios)
  ) {
    throw new TypeError('Los cambios deben ser un objeto.');
  }

  const productos = leerProductos();
  const indice = productos.findIndex(
    (producto) => String(producto.id) === String(id),
  );

  if (indice === -1) {
    throw new Error(`No existe un producto con el ID "${id}".`);
  }

  const productoActualizado = {
    ...productos[indice],
    ...cambios,
    id: productos[indice].id,
  };

  validarProducto(productoActualizado, indice, {
    permitirDescriptionAusente: true,
  });

  const productosActualizados = [...productos];
  productosActualizados[indice] = productoActualizado;
  guardarProductos(productosActualizados);

  return { ...productoActualizado };
}

export async function eliminarProducto(id) {
  const productos = leerProductos();
  const indice = productos.findIndex(
    (producto) => String(producto.id) === String(id),
  );

  if (indice === -1) {
    throw new Error(`No existe un producto con el ID "${id}".`);
  }

  const [productoEliminado] = productos.splice(indice, 1);
  guardarProductos(productos);

  return { ...productoEliminado };
}
