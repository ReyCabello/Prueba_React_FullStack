
import { useState, useEffect } from 'react';
import { FormField } from '../molecules/FormField.jsx';
import { SelectFormField } from '../molecules/SelectFormField.jsx';
import { InventoryTableRow } from '../molecules/InventoryTableRow.jsx';
import CardDetailModal from '../molecules/CardDetailModal.jsx';
import Boton from '../atoms/Button.jsx';

import {
    obtenerProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} from '../../services/productosService';

import {
    obtenerImagenesPorProducto,
    registrarImagen
} from '../../services/imagenesService';

import { subirImagenImgBB } from '../../services/imgbbService';

const API = '/api/v1';

const obtenerLista = (respuesta) => {
    if (Array.isArray(respuesta)) return respuesta;
    return respuesta?.content || respuesta?.data || [];
};

const productoParaVista = (producto, imagenes = [], tipos = []) => {
    const imagenPrincipal = imagenes.find(img => img.principal) || imagenes[0];

    const tipo = tipos.find(
        item => Number(item.idTipo) === Number(producto.idTipo)
    );

    return {
        id: producto.idProducto,
        name: producto.nombre,
        price: Number(producto.precio),
        stock: producto.stock,
        rarity: tipo?.nombre || 'Sin tipo',
        image: imagenPrincipal?.url || '',
        description: producto.descripcion || '',
        idExpansion: producto.idExpansion,
        idTipo: producto.idTipo,
        idMarca: producto.idMarca,
        activo: producto.activo
    };
};

export function InventoryManager() {
    const [cards, setCards] = useState([]);
    const [expansiones, setExpansiones] = useState([]);
    const [tipos, setTipos] = useState([]);
    const [marcas, setMarcas] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [showCardModal, setShowCardModal] = useState(false);
    const [selectedCardForModal, setSelectedCardForModal] = useState(null);
    const [editingCardId, setEditingCardId] = useState(null);

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        stock: '',
        idExpansion: '',
        idTipo: '',
        idMarca: '',
        image: '',
        description: ''
    });

    const cargarCatalogos = async () => {
        const [expansionesData, tiposData, marcasData] =
            await Promise.all([
                fetch(`${import.meta.env.VITE_API_URL}${API}/expansiones`)
                    .then(r => {
                        if (!r.ok) throw new Error('No se pudieron cargar las expansiones');
                        return r.json();
                    }),
                fetch(`${import.meta.env.VITE_API_URL}${API}/tipos`)
                    .then(r => {
                        if (!r.ok) throw new Error('No se pudieron cargar los tipos');
                        return r.json();
                    }),
                fetch(`${import.meta.env.VITE_API_URL}${API}/marcas`)
                    .then(r => {
                        if (!r.ok) throw new Error('No se pudieron cargar las marcas');
                        return r.json();
                    })
            ]);

        setExpansiones(obtenerLista(expansionesData));
        setTipos(obtenerLista(tiposData));
        setMarcas(obtenerLista(marcasData));
    };

    const cargarProductos = async () => {
        const respuesta = await obtenerProductos();
        const productos = obtenerLista(respuesta);

        const productosConImagenes = await Promise.all(
            productos.map(async producto => {
                try {
                    const imagenes = await obtenerImagenesPorProducto(
                        producto.idProducto
                    );

                    return productoParaVista(
                        producto,
                        obtenerLista(imagenes),
                        tipos
                    );
                } catch {
                    return productoParaVista(producto, [], tipos);
                }
            })
        );

        setCards(productosConImagenes);
    };

    const cargarInventario = async () => {
        setLoading(true);
        setError('');

        try {
            await cargarCatalogos();

            const [expansionesData, tiposData, marcasData, productosData] =
                await Promise.all([
                    fetch(`${import.meta.env.VITE_API_URL}${API}/expansiones`).then(r => {
                        if (!r.ok) throw new Error('Error al cargar expansiones');
                        return r.json();
                    }),
                    fetch(`${import.meta.env.VITE_API_URL}${API}/tipos`).then(r => {
                        if (!r.ok) throw new Error('Error al cargar tipos');
                        return r.json();
                    }),
                    fetch(`${import.meta.env.VITE_API_URL}${API}/marcas`).then(r => {
                        if (!r.ok) throw new Error('Error al cargar marcas');
                        return r.json();
                    }),
                    obtenerProductos()
                ]);

            const listaExpansiones = obtenerLista(expansionesData);
            const listaTipos = obtenerLista(tiposData);
            const listaMarcas = obtenerLista(marcasData);
            const productos = obtenerLista(productosData);

            setExpansiones(listaExpansiones);
            setTipos(listaTipos);
            setMarcas(listaMarcas);

            // Guardar los identificadores de las primeras opciones
            setFormData(prev => ({
                ...prev,
                idExpansion: prev.idExpansion || String(listaExpansiones[0]?.idExpansion ?? ''),
                idTipo: prev.idTipo || String(listaTipos[0]?.idTipo ?? ''),
                idMarca: prev.idMarca || String(listaMarcas[0]?.idMarca ?? '')
            }));

            const productosConImagenes = await Promise.all(
                productos.map(async producto => {
                    try {
                        const imagenes = await obtenerImagenesPorProducto(
                            producto.idProducto
                        );

                        return productoParaVista(
                            producto,
                            obtenerLista(imagenes),
                            listaTipos
                        );
                    } catch {
                        return productoParaVista(producto, [], listaTipos);
                    }
                })
            );

            setCards(productosConImagenes);
        } catch (err) {
            setError(err.message || 'No se pudo cargar el inventario');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarInventario();
    }, []);

    useEffect(() => {
        return () => {
            if (imagePreview) URL.revokeObjectURL(imagePreview);
        };
    }, [imagePreview]);

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const formatosPermitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!formatosPermitidos.includes(file.type)) {
            alert('Selecciona una imagen JPG, PNG o WEBP.');
            e.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('La imagen no puede superar los 5 MB.');
            e.target.value = '';
            return;
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview('');
        setFormData(prev => ({ ...prev, image: '' }));
    };

    const limpiarFormulario = () => {
        setFormData({
            name: '',
            price: '',
            stock: '',
            idExpansion: '',
            idTipo: '',
            idMarca: '',
            image: '',
            description: ''
        });

        setImageFile(null);
        setImagePreview('');
        setEditingCardId(null);
    };

    const handleAddCard = async (e) => {
        e.preventDefault();

        if (
            !formData.name.trim() ||
            !formData.price ||
            !formData.idExpansion ||
            !formData.idTipo ||
            !formData.idMarca
        ) {
            alert('Completa nombre, precio, expansión, tipo y marca.');
            return;
        }

        if (Number(formData.price) <= 0 || Number(formData.stock || 0) < 0) {
            alert('Revisa el precio y el stock ingresados.');
            return;
        }

        setSaving(true);
        setError('');

        try {
            const producto = {
                nombre: formData.name.trim(),
                precio: Number(formData.price),
                stock: Number(formData.stock || 0),
                descripcion: formData.description,
                activo: true,
                idExpansion: Number(formData.idExpansion),
                idTipo: Number(formData.idTipo),
                idMarca: Number(formData.idMarca)
            };

            let productoGuardado;

            if (editingCardId) {
                productoGuardado = await actualizarProducto(
                    editingCardId,
                    producto
                );
            } else {
                productoGuardado = await crearProducto(producto);
            }

            const idProducto =
                productoGuardado?.idProducto || editingCardId;

            if (!idProducto) {
                throw new Error('El backend no devolvió el idProducto.');
            }

            let urlImagen = '';

            if (imageFile) {
                urlImagen = await subirImagenImgBB(imageFile);
            } else if (!editingCardId && formData.image.trim()) {
                urlImagen = formData.image.trim();
            }

            if (urlImagen) {
                await registrarImagen({
                    url: urlImagen,
                    principal: true,
                    idProducto: Number(idProducto)
                });
            }

            await cargarInventario();
            limpiarFormulario();

            alert(
                editingCardId
                    ? 'Producto actualizado correctamente.'
                    : 'Producto creado correctamente.'
            );
        } catch (err) {
            setError(
                err.message ||
                'Ocurrió un error al guardar el producto.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteCard = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar este producto?')) {
            return;
        }

        try {
            await eliminarProducto(id);
            await cargarInventario();
        } catch (err) {
            setError(err.message || 'No se pudo eliminar el producto.');
        }
    };

    const handleOpenCardModal = (card) => {
        setSelectedCardForModal(card);
        setShowCardModal(true);
    };

    const handleCloseCardModal = () => {
        setShowCardModal(false);
    };

    const handleEditCard = (card) => {
        setEditingCardId(card.id);

        setFormData({
            name: card.name || '',
            price: card.price || '',
            stock: card.stock ?? '',
            idExpansion: card.idExpansion || '',
            idTipo: card.idTipo || '',
            idMarca: card.idMarca || '',
            image: card.image || '',
            description: card.description || ''
        });

        setImageFile(null);
        setImagePreview('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const expansionOptions = expansiones.map(item => ({
        value: String(item.idExpansion),
        label: item.nombre
    }));

    const tipoOptions = tipos.map(item => ({
        value: String(item.idTipo),
        label: item.nombre
    }));

    const marcaOptions = marcas.map(item => ({
        value: String(item.idMarca),
        label: item.nombre
    }));

    const currentImage = imagePreview || formData.image;

    return (
        <div className="container py-4">
            <div className="card bg-dark text-white p-4 mb-4 border-warning shadow">
                <h2 className="text-warning h4 mb-3">
                    {editingCardId ? 'Editar Producto' : 'Agregar Nuevo Producto'}
                </h2>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleAddCard}>
                    <div className="row g-3">
                        <div className="col-12 col-md-9">
                            <div className="row g-3">
                                <div className="col-12 col-md-6">
                                    <FormField
                                        label="Nombre del Producto"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Ej: Fe sin límite"
                                    />
                                </div>

                                <div className="col-6 col-md-3">
                                    <FormField
                                        label="Precio ($)"
                                        name="price"
                                        type="number"
                                        required
                                        value={formData.price}
                                        onChange={handleChange}
                                        placeholder="Ej: 15000"
                                    />
                                </div>

                                <div className="col-6 col-md-3">
                                    <FormField
                                        label="Stock"
                                        name="stock"
                                        type="number"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        placeholder="Ej: 3"
                                    />
                                </div>

                                <div className="col-12 col-md-4">
                                    <SelectFormField
                                        label="Expansión"
                                        name="idExpansion"
                                        options={expansionOptions}
                                        value={formData.idExpansion}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-12 col-md-4">
                                    <SelectFormField
                                        label="Tipo"
                                        name="idTipo"
                                        options={tipoOptions}
                                        value={formData.idTipo}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-12 col-md-4">
                                    <SelectFormField
                                        label="Marca"
                                        name="idMarca"
                                        options={marcaOptions}
                                        value={formData.idMarca}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-12">
                                    <FormField
                                        label="URL de la Imagen (opcional)"
                                        name="image"
                                        value={formData.image}
                                        onChange={handleChange}
                                        placeholder="https://..."
                                    />
                                </div>

                                <div className="col-12">
                                    <label className="form-label">
                                        Seleccionar imagen desde el computador
                                    </label>

                                    <input
                                        type="file"
                                        className="form-control"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                    />

                                    <small className="text-secondary">
                                        Formatos JPG, PNG o WEBP. Máximo 5 MB.
                                    </small>
                                </div>

                                {imageFile && (
                                    <div className="col-12">
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={handleRemoveImage}
                                        >
                                            Quitar imagen seleccionada
                                        </button>
                                    </div>
                                )}

                                <div className="col-12">
                                    <FormField
                                        as="textarea"
                                        label="Descripción"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Describe el producto..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="col-12 col-md-3 d-flex flex-column align-items-center justify-content-center border-start border-secondary ps-3">
                            <p className="text-muted small mb-2 fw-bold">
                                Vista Previa
                            </p>

                            <div
                                className="border border-warning rounded d-flex align-items-center justify-content-center overflow-hidden bg-black"
                                style={{ width: '130px', height: '180px' }}
                            >
                                {currentImage ? (
                                    <img
                                        src={currentImage}
                                        alt="Vista previa del producto"
                                        className="w-100 h-100"
                                        style={{ objectFit: 'cover' }}
                                    />
                                ) : (
                                    <span className="text-muted small text-center px-2">
                                        Selecciona una imagen
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 d-grid">
                        <Boton
                            texto={
                                saving
                                    ? 'Guardando...'
                                    : editingCardId
                                        ? 'Guardar Cambios'
                                        : 'Guardar en Inventario'
                            }
                            tipo="submit"
                            variante="warning"
                        />
                    </div>
                </form>
            </div>

            <div className="card bg-dark text-white p-4 border-warning shadow">
                <h2 className="text-warning h4 mb-3">
                    Inventario Actual ({cards.length})
                </h2>

                {loading ? (
                    <p className="text-center">Cargando inventario...</p>
                ) : cards.length === 0 ? (
                    <p className="text-center text-secondary">
                        No hay productos registrados.
                    </p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-dark table-hover align-middle m-0">
                            <thead>
                                <tr>
                                    <th style={{ width: '220px' }}>Producto</th>
                                    <th>Nombre</th>
                                    <th>Tipo</th>
                                    <th>Precio</th>
                                    <th>Stock</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cards.map(card => (
                                    <InventoryTableRow
                                        key={card.id}
                                        item={card}
                                        onDelete={handleDeleteCard}
                                        onEdit={handleEditCard}
                                        onOpenModal={handleOpenCardModal}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <CardDetailModal
                show={showCardModal}
                handleClose={handleCloseCardModal}
                card={selectedCardForModal}
            />
        </div>
    );
}
