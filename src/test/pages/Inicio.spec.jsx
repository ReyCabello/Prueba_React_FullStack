import React from 'react';
import {
    render,
    screen,
    cleanup
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { Inicio } from '../../pages/Inicio';

describe('Pruebas unitarias de Inicio', () => {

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
                return respuestaJson([
                    {
                        idProducto: 1,
                        nombre: 'Carta Dragón',
                        descripcion: 'Carta de prueba',
                        precio: 1000,
                        stock: 5,
                        activo: true
                    }
                ]);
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

    async function renderInicio() {
        const resultado = render(
            <MemoryRouter>
                <Inicio />
            </MemoryRouter>
        );

        await screen.findByRole('heading', {
            name: 'Productos destacados'
        });

        return resultado;
    }

    it('debe renderizar la página de inicio', async () => {
        const { container } = await renderInicio();

        expect(
            container.querySelector('main')
        ).not.toBeNull();
    });

    it('debe mostrar las tres secciones principales', async () => {
        const { container } = await renderInicio();

        expect(
            container.querySelector('main').children.length
        ).toBe(3);

        expect(
            screen.getByRole('heading', {
                name: 'Sobre nuestra tienda'
            })
        ).toBeTruthy();
    });

    it('debe renderizar la sección de bienvenida', async () => {
        await renderInicio();

        expect(
            screen.getByRole('heading', {
                name: '¡Encuentra las cartas que buscas!'
            })
        ).toBeTruthy();
    });

    it('debe renderizar los productos destacados', async () => {
        await renderInicio();

        expect(
            screen.getByRole('heading', {
                name: 'Productos destacados'
            })
        ).toBeTruthy();

        expect(
            screen.getByText('Carta Dragón')
        ).toBeTruthy();
    });

    it('debe aplicar las clases principales de la página', async () => {
        const { container } = await renderInicio();

        const main = container.querySelector('main');

        expect(main.className).toContain('bg-dark');
        expect(main.className).toContain('min-vh-100');
    });
});