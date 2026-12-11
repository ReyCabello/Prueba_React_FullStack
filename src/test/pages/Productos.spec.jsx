import React from 'react';
import {
    render,
    screen,
    waitFor,
    fireEvent,
    cleanup
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { Productos } from '../../pages/Productos';

describe('Pruebas unitarias de Productos', () => {

    const productosSimulados = [
        {
            idProducto: 1,
            nombre: 'Carta Dragón',
            descripcion: 'Carta de prueba',
            precio: 1000,
            stock: 5,
            activo: true
        },
        {
            idProducto: 2,
            nombre: 'Carta Inactiva',
            descripcion: 'Carta no disponible',
            precio: 2000,
            stock: 3,
            activo: false
        }
    ];

    function respuestaJson(datos) {
        return new Response(JSON.stringify(datos), {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();

        spyOn(window, 'fetch').and.callFake(async (url) => {
            const ruta = String(url);

            if (ruta.endsWith('/api/v1/productos')) {
                return respuestaJson(productosSimulados);
            }

            if (ruta.endsWith('/api/v1/imagenes')) {
                return respuestaJson([]);
            }

            throw new Error('Solicitud no simulada: ' + ruta);
        });
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
        sessionStorage.clear();
    });

    function renderizarProductos() {
        return render(
            <MemoryRouter>
                <AuthProvider>
                    <Productos />
                </AuthProvider>
            </MemoryRouter>
        );
    }

    it('debe mostrar el título del catálogo', async () => {
        renderizarProductos();

        expect(
            screen.getByRole('heading', {
                name: 'Catálogo de Cartas'
            })
        ).toBeTruthy();

        await screen.findByText('Carta Dragón');
    });

    it('debe mostrar el contador inicial del carrito en cero', async () => {
        renderizarProductos();

        expect(
            screen.getByText('Productos: 0')
        ).toBeTruthy();

        await screen.findByText('Carta Dragón');
    });

    it('debe mostrar el total inicial del carrito en cero', async () => {
        renderizarProductos();

        expect(
            screen.getByText(/Total: \$0/)
        ).toBeTruthy();

        await screen.findByText('Carta Dragón');
    });

    it('debe cargar los productos activos desde la API', async () => {
        renderizarProductos();

        expect(
            await screen.findByText('Carta Dragón')
        ).toBeTruthy();

        expect(
            screen.queryByText('Carta Inactiva')
        ).toBeNull();

        expect(window.fetch).toHaveBeenCalledWith(
            'https://api.test.invalid/api/v1/productos',
            jasmine.any(Object)
        );
    });

    it('debe agregar un producto y guardar el carrito en localStorage', async () => {
        renderizarProductos();

        const botonAgregar = await screen.findByRole(
            'button',
            { name: 'Agregar' }
        );

        fireEvent.click(botonAgregar);

        await waitFor(() => {
            const carrito = JSON.parse(
                localStorage.getItem('carrito')
            );

            expect(carrito.length).toBe(1);
            expect(carrito[0].id).toBe(1);
            expect(carrito[0].cantidad).toBe(1);
            expect(carrito[0].price).toBe(1000);
        });

        expect(
            screen.getByText('Productos: 1')
        ).toBeTruthy();
    });
});