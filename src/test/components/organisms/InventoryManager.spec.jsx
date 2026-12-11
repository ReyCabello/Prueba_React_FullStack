import React from 'react';
import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup
} from '@testing-library/react';

import { InventoryManager } from '../../../components/organisms/InventoryManager';

describe('Pruebas del componente InventoryManager', () => {

    let productosSimulados;

    function respuestaJson(datos, status = 200) {
        return new Response(JSON.stringify(datos), {
            status: status,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();

        productosSimulados = [
            {
                idProducto: 1,
                nombre: 'Carta Dragón',
                precio: 10000,
                stock: 5,
                descripcion: 'Primera carta de prueba',
                activo: true,
                idExpansion: 1,
                idTipo: 1,
                idMarca: 1
            },
            {
                idProducto: 2,
                nombre: 'Carta Guerrero',
                precio: 15000,
                stock: 3,
                descripcion: 'Segunda carta de prueba',
                activo: true,
                idExpansion: 1,
                idTipo: 1,
                idMarca: 1
            }
        ];

        spyOn(window, 'alert');

        spyOn(window, 'fetch').and.callFake(
            async (url, opciones = {}) => {

                const ruta = new URL(String(url)).pathname;
                const metodo = opciones.method || 'GET';

                if (ruta === '/api/v1/expansiones' && metodo === 'GET') {
                    return respuestaJson([
                        {
                            idExpansion: 1,
                            nombre: 'El Reto'
                        }
                    ]);
                }

                if (ruta === '/api/v1/tipos' && metodo === 'GET') {
                    return respuestaJson([
                        {
                            idTipo: 1,
                            nombre: 'Aliado'
                        }
                    ]);
                }

                if (ruta === '/api/v1/marcas' && metodo === 'GET') {
                    return respuestaJson([
                        {
                            idMarca: 1,
                            nombre: 'Primera Era'
                        }
                    ]);
                }

                if (ruta === '/api/v1/productos' && metodo === 'GET') {
                    return respuestaJson(productosSimulados);
                }

                if (
                    ruta.startsWith('/api/v1/imagenes/producto/') &&
                    metodo === 'GET'
                ) {
                    return respuestaJson([]);
                }

                if (ruta === '/api/v1/productos' && metodo === 'POST') {

                    const datos = JSON.parse(opciones.body);

                    const nuevoProducto = {
                        ...datos,
                        idProducto: 3
                    };

                    productosSimulados.push(nuevoProducto);

                    return respuestaJson(nuevoProducto, 201);
                }

                throw new Error(
                    'Solicitud no simulada: ' + metodo + ' ' + ruta
                );
            }
        );
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
        sessionStorage.clear();
    });

    it('1. renderiza el título del formulario y el recuento inicial de inventario', async () => {

        render(<InventoryManager />);

        expect(
            screen.getByRole('heading', {
                name: 'Agregar Nuevo Producto'
            })
        ).toBeTruthy();

        expect(
            await screen.findByText('Inventario Actual (2)')
        ).toBeTruthy();

        expect(
            screen.getByText('Carta Dragón')
        ).toBeTruthy();

        expect(
            screen.getByText('Carta Guerrero')
        ).toBeTruthy();
    });

    it('2. agrega un nuevo producto al enviar el formulario con datos válidos', async () => {

        render(<InventoryManager />);

        await screen.findByText('Inventario Actual (2)');

        const inputNombre = screen.getByPlaceholderText(
            'Ej: Fe sin límite'
        );

        const inputPrecio = screen.getByPlaceholderText(
            'Ej: 15000'
        );

        fireEvent.change(inputNombre, {
            target: {
                value: 'Dragón Blanco'
            }
        });

        fireEvent.change(inputPrecio, {
            target: {
                value: '25000'
            }
        });

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Guardar en Inventario'
            })
        );

        await waitFor(() => {
            expect(
                screen.getByText('Inventario Actual (3)')
            ).toBeTruthy();

            expect(
                screen.getByText('Dragón Blanco')
            ).toBeTruthy();

            expect(window.alert).toHaveBeenCalledWith(
                'Producto creado correctamente.'
            );
        });

        const solicitudPost = window.fetch.calls.allArgs().find(
            ([url, opciones]) =>
                String(url).endsWith('/api/v1/productos') &&
                opciones?.method === 'POST'
        );

        expect(solicitudPost).toBeDefined();

        const productoEnviado = JSON.parse(
            solicitudPost[1].body
        );

        expect(productoEnviado).toEqual({
            nombre: 'Dragón Blanco',
            precio: 25000,
            stock: 0,
            descripcion: '',
            activo: true,
            idExpansion: 1,
            idTipo: 1,
            idMarca: 1
        });
    });

    it('3. renderiza los encabezados de la tabla de inventario correctamente', async () => {

        render(<InventoryManager />);

        await screen.findByRole('table');

        expect(
            screen.getByRole('columnheader', {
                name: 'Producto'
            })
        ).toBeTruthy();

        expect(
            screen.getByRole('columnheader', {
                name: 'Nombre'
            })
        ).toBeTruthy();

        expect(
            screen.getByRole('columnheader', {
                name: 'Tipo'
            })
        ).toBeTruthy();

        expect(
            screen.getByRole('columnheader', {
                name: 'Precio'
            })
        ).toBeTruthy();

        expect(
            screen.getByRole('columnheader', {
                name: 'Stock'
            })
        ).toBeTruthy();

        expect(
            screen.getByRole('columnheader', {
                name: 'Acciones'
            })
        ).toBeTruthy();
    });
});