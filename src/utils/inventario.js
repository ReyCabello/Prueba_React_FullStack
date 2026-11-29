
import { products } from '../data/Products';

const CLAVE_INVENTARIO = 'cartas_inventario';

export function obtenerInventarioCompartido() {
    const productosBase = products.map((producto) => ({
        ...producto,
        rarity: 'Cortesano',
    }));

    try {
        const guardados = JSON.parse(
        localStorage.getItem(CLAVE_INVENTARIO)
        );

        if (!Array.isArray(guardados)) {
        return productosBase;
        }

        const inventarioActualizado = productosBase.map((producto) => {
        const existente = guardados.find(
            (item) => String(item.id) === String(producto.id)
        );

        return existente
            ? { ...producto, ...existente }
            : producto;
        });

        // Conserva cartas agregadas desde el administrador.
        const cartasAdicionales = guardados.filter(
        (item) =>
            !productosBase.some(
            (producto) => String(producto.id) === String(item.id)
            )
        );

        return [...inventarioActualizado, ...cartasAdicionales];
    } catch {
        return productosBase;
    }
}
