import React from 'react';
import {
    render,
    screen,
    fireEvent,
    cleanup
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { ProductosDestacados } from '../../../components/organisms/ProductosDestacados';

describe('ProductosDestacados Organism (Karma)', () => {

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
            nombre: 'Carta Guerrero',
            descripcion: 'Segunda carta',
            precio: 2000,
            stock: 3,
            activo: true
        },
        {
            idProducto: 3,
            nombre: 'Carta Mago',
            descripcion: 'Tercera carta',
            precio: 3000,
            stock: 4,
            activo: true
        },
        {
            idProducto: 4,
            nombre: 'Carta Extra',
            descripcion: 'Cuarta carta',
            precio: 4000,
            stock: 2,
            activo: true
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

    function renderizarDestacados() {
        return render(
            <MemoryRouter>
                <ProductosDestacados />
            </MemoryRouter>
        );
    }

    it('carga los productos desde la API y renderiza la sección', async () => {
        renderizarDestacados();

        expect(
            await screen.findByRole('heading', {
                name: 'Productos destacados'
            })
        ).toBeTruthy();

        expect(window.fetch).toHaveBeenCalledWith(
            'https://api.test.invalid/api/v1/productos',
            jasmine.any(Object)
        );
    });

    it('muestra únicamente los tres primeros productos destacados', async () => {
        renderizarDestacados();

        expect(
            await screen.findByText('Carta Dragón')
        ).toBeTruthy();

        expect(
            screen.getByText('Carta Guerrero')
        ).toBeTruthy();

        expect(
            screen.getByText('Carta Mago')
        ).toBeTruthy();

        expect(
            screen.queryByText('Carta Extra')
        ).toBeNull();
    });

    it('permite abrir y cerrar el detalle de un producto', async () => {
        renderizarDestacados();

        const producto = await screen.findByRole('button', {
            name: 'Ver detalles de Carta Dragón'
        });

        fireEvent.click(producto);

        expect(
            screen.getByRole('dialog')
        ).toBeTruthy();

        expect(
            screen.getByText('Carta de prueba')
        ).toBeTruthy();

        fireEvent.click(
            screen.getAllByRole('button', {
                name: 'Cerrar'
            })[0]
        );

        expect(
            screen.queryByRole('dialog')
        ).toBeNull();
    });
});