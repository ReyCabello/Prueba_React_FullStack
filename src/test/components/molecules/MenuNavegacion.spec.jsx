import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../../context/AuthContext';
import { MenuNavegacion } from '../../../components/molecules/MenuNavegacion';

describe('Pruebas del componente MenuNavegacion (Karma)', () => {

    beforeEach(() => {
        sessionStorage.clear();
    });

    afterEach(() => {
        cleanup();
        sessionStorage.clear();
    });

    function renderizarMenu() {
        return render(
            <MemoryRouter>
                <AuthProvider>
                    <MenuNavegacion estaAutenticado={false} />
                </AuthProvider>
            </MemoryRouter>
        );
    }

    it('1. renderiza el contenedor del menú de navegación correctamente', () => {
        renderizarMenu();

        const menu = screen.getByRole('navigation', {
            name: 'Navegación principal'
        });

        expect(menu).toBeTruthy();
    });

    it('2. despliega los enlaces principales de la aplicación', () => {
        renderizarMenu();

        expect(screen.getByRole('link', { name: 'Inicio' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Productos' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Nosotros' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Noticias' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Contacto' })).toBeTruthy();
    });

    it('3. muestra el enlace para iniciar sesión al visitante', () => {
        renderizarMenu();

        const enlace = screen.getByRole('link', {
            name: 'Iniciar Sesión'
        });

        expect(enlace.getAttribute('href')).toBe('/login');
    });
});