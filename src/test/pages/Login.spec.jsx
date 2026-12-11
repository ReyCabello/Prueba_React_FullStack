import React from 'react';
import {
    render,
    screen,
    fireEvent,
    cleanup
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { Login } from '../../pages/Login';

describe('Pruebas unitarias de Login', () => {

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();

        spyOn(window, 'fetch').and.callFake(
            async (url, opciones) => {

                if (
                    String(url).endsWith('/api/v1/autenticacion/login') &&
                    opciones.method === 'POST'
                ) {
                    return new Response(
                        JSON.stringify({
                            message: 'Credenciales incorrectas.'
                        }),
                        {
                            status: 401,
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

    function renderizarLogin() {
        return render(
            <MemoryRouter>
                <AuthProvider>
                    <Login />
                </AuthProvider>
            </MemoryRouter>
        );
    }

    function enviarFormulario() {
        fireEvent.click(
            screen.getByRole('button', {
                name: 'ENTRAR A LA AVENTURA'
            })
        );
    }

    it('debe mostrar el título de inicio de sesión', () => {
        renderizarLogin();

        expect(
            screen.getByRole('heading', {
                name: 'Iniciar sesión'
            })
        ).toBeTruthy();
    });

    it('debe mostrar un error si el correo está vacío', () => {
        renderizarLogin();

        enviarFormulario();

        expect(
            screen.getByText(
                'El correo electrónico es obligatorio.'
            )
        ).toBeTruthy();

        expect(window.fetch).not.toHaveBeenCalled();
    });

    it('debe mostrar un error si la contraseña está vacía', () => {
        renderizarLogin();

        enviarFormulario();

        expect(
            screen.getByText(
                'La contraseña es obligatoria.'
            )
        ).toBeTruthy();

        expect(window.fetch).not.toHaveBeenCalled();
    });

    it('debe rechazar un correo con formato inválido', () => {
        renderizarLogin();

        fireEvent.change(
            screen.getByPlaceholderText('Ingresa tu correo'),
            {
                target: {
                    value: 'correo-invalido'
                }
            }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Ingresa tu contraseña'),
            {
                target: {
                    value: 'ClavePrueba123'
                }
            }
        );

        enviarFormulario();

        expect(
            screen.getByText(
                'Ingresa un correo electrónico válido.'
            )
        ).toBeTruthy();

        expect(window.fetch).not.toHaveBeenCalled();
    });

    it('debe mostrar el error cuando el backend rechaza las credenciales', async () => {
        renderizarLogin();

        fireEvent.change(
            screen.getByPlaceholderText('Ingresa tu correo'),
            {
                target: {
                    value: 'persona@gmail.com'
                }
            }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Ingresa tu contraseña'),
            {
                target: {
                    value: 'abc'
                }
            }
        );

        enviarFormulario();

        expect(
            await screen.findByText(
                'Credenciales incorrectas.'
            )
        ).toBeTruthy();

        expect(window.fetch).toHaveBeenCalledWith(
            'https://api.test.invalid/api/v1/autenticacion/login',
            jasmine.objectContaining({
                method: 'POST',
                body: JSON.stringify({
                    email: 'persona@gmail.com',
                    password: 'abc'
                })
            })
        );

        expect(
            sessionStorage.getItem('accessToken')
        ).toBeNull();

        expect(
            sessionStorage.getItem('refreshToken')
        ).toBeNull();
    });
});