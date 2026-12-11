import React from 'react';
import {
    render,
    screen,
    fireEvent,
    cleanup
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { Carrito } from '../../pages/Carrito';

describe('Pruebas unitarias de Carrito', () => {

    const imagenPrueba =
        'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E';

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
        sessionStorage.clear();
    });

    function renderizarCarrito() {
        return render(
            <MemoryRouter>
                <Carrito />
            </MemoryRouter>
        );
    }

    function guardarProducto(cantidad) {
        localStorage.setItem(
            'carrito',
            JSON.stringify([
                {
                    id: 1,
                    name: 'Carta Dragón',
                    price: 1000,
                    cantidad: cantidad,
                    image: imagenPrueba,
                    stock: 5
                }
            ])
        );
    }

    it('debe mostrar el título del carrito', () => {
        renderizarCarrito();

        expect(
            screen.getByRole('heading', {
                name: 'Mi carrito de compras'
            })
        ).toBeTruthy();
    });

    it('debe mostrar un mensaje si el carrito está vacío', () => {
        renderizarCarrito();

        expect(
            screen.getByText('Tu carrito está vacío.')
        ).toBeTruthy();
    });

    it('debe mostrar los productos guardados en el carrito', () => {
        guardarProducto(2);
        renderizarCarrito();

        expect(
            screen.getByText('Carta Dragón')
        ).toBeTruthy();

        expect(
            screen.getByText('Productos: 2')
        ).toBeTruthy();
    });

    it('debe eliminar un producto del carrito', () => {
        guardarProducto(1);
        renderizarCarrito();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar'
            })
        );

        expect(
            screen.getByText('Tu carrito está vacío.')
        ).toBeTruthy();

        expect(
            JSON.parse(localStorage.getItem('carrito'))
        ).toEqual([]);
    });

    it('debe vaciar el carrito al presionar Vaciar carrito', () => {
        guardarProducto(2);
        renderizarCarrito();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Vaciar carrito'
            })
        );

        expect(
            screen.getByText('Tu carrito está vacío.')
        ).toBeTruthy();

        expect(
            JSON.parse(localStorage.getItem('carrito'))
        ).toEqual([]);
    });
});