import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../../context/AuthContext';
import { Header } from '../../../components/organisms/Header';

describe('Header Organism (Karma)', () => {

    beforeEach(() => {
        sessionStorage.clear();
    });

    afterEach(() => {
        cleanup();
        sessionStorage.clear();
    });

    function renderizarHeader() {
        return render(
            <MemoryRouter>
                <AuthProvider>
                    <Header />
                </AuthProvider>
            </MemoryRouter>
        );
    }

    it('renderiza el logo y la marca dentro del encabezado', () => {
        renderizarHeader();

        const logo = screen.getByRole('img', {
            name: 'Logo de Mitos y Leyendas'
        });

        const titulo = screen.getByRole('heading', {
            name: 'El Caldero de la Abundancia'
        });

        expect(logo).toBeTruthy();
        expect(titulo).toBeTruthy();
    });

    it('renderiza el menú de navegación principal', () => {
        renderizarHeader();

        const menu = screen.getByRole('navigation', {
            name: 'Navegación principal'
        });

        expect(menu).toBeTruthy();

        expect(screen.getByRole('link', {
            name: 'Inicio'
        })).toBeTruthy();
    });

    it('renderiza el botón del carrito de compras para el visitante', () => {
        renderizarHeader();

        const carrito = screen.getByRole('button', {
            name: 'Carrito de compras'
        });

        expect(carrito).toBeTruthy();
    });
});