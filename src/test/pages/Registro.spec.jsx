import React from 'react';
import {
    render,
    screen,
    fireEvent,
    cleanup
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { Registro } from '../../pages/Registro';

describe('Pruebas unitarias de Registro', () => {

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();

        spyOn(window, 'fetch').and.callFake(
            async (url, opciones) => {

                if (
                    String(url).endsWith('/api/v1/usuarios/registro') &&
                    opciones.method === 'POST'
                ) {
                    return new Response(
                        JSON.stringify({
                            message: 'La contraseña debe tener al menos 8 caracteres.'
                        }),
                        {
                            status: 400,
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        }
                    );
                }

                throw new Error(
                    'Solicitud no simulada: ' + url
                );
            }
        );
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
        sessionStorage.clear();
    });

    function renderizarRegistro() {
        return render(
            <MemoryRouter>
                <Registro />
            </MemoryRouter>
        );
    }

    function enviarFormulario() {
        fireEvent.click(
            screen.getByRole('button', {
                name: /crear cuenta/i
            })
        );
    }

    function completarFormulario(password, confirmacion) {

        fireEvent.change(
            document.getElementById('registro-nombre'),
            {
                target: {
                    value: 'Usuario Prueba'
                }
            }
        );

        fireEvent.change(
            document.getElementById('registro-email'),
            {
                target: {
                    value: 'persona@gmail.com'
                }
            }
        );

        fireEvent.change(
            document.getElementById('registro-password'),
            {
                target: {
                    value: password
                }
            }
        );

        fireEvent.change(
            document.getElementById('registro-confirmacion'),
            {
                target: {
                    value: confirmacion
                }
            }
        );
    }

    it('debe mostrar el título de registro', () => {
        renderizarRegistro();

        expect(
            screen.getByRole('heading', {
                name: 'Crear una cuenta'
            })
        ).toBeTruthy();
    });

    it('debe mostrar un error si el nombre está vacío', () => {
        renderizarRegistro();

        enviarFormulario();

        expect(
            screen.getByText(
                'El nombre es obligatorio.'
            )
        ).toBeTruthy();

        expect(window.fetch).not.toHaveBeenCalled();
    });

    it('debe mostrar un error si el correo está vacío', () => {
        renderizarRegistro();

        enviarFormulario();

        expect(
            screen.getByText(
                'El correo electrónico es obligatorio.'
            )
        ).toBeTruthy();

        expect(window.fetch).not.toHaveBeenCalled();
    });

    it('debe mostrar el error del backend ante una contraseña demasiado corta', async () => {
        renderizarRegistro();

        completarFormulario('abc', 'abc');

        enviarFormulario();

        expect(
            await screen.findByText(
                'La contraseña debe tener al menos 8 caracteres.'
            )
        ).toBeTruthy();

        expect(window.fetch).toHaveBeenCalledWith(
            'https://api.test.invalid/api/v1/usuarios/registro',
            jasmine.objectContaining({
                method: 'POST',
                body: JSON.stringify({
                    nombre: 'Usuario Prueba',
                    email: 'persona@gmail.com',
                    password: 'abc'
                })
            })
        );

        expect(
            screen.queryByText(
                '¡Cuenta creada correctamente!'
            )
        ).toBeNull();
    });

    it('debe mostrar un error si las contraseñas no coinciden', () => {
        renderizarRegistro();

        completarFormulario(
            'ClavePrueba123',
            'ClaveDiferente123'
        );

        enviarFormulario();

        expect(
            screen.getByText(
                'Las contraseñas no coinciden.'
            )
        ).toBeTruthy();

        expect(window.fetch).not.toHaveBeenCalled();
    });
});