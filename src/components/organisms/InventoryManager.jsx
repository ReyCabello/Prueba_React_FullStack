
import { useState, useEffect, useRef } from 'react';
import { FormField } from '../molecules/FormField.jsx';
import { SelectFormField } from '../molecules/SelectFormField.jsx';
import { InventoryTableRow } from '../molecules/InventoryTableRow.jsx';
import CardDetailModal from '../molecules/CardDetailModal.jsx';
import Boton from '../atoms/Button.jsx';

import {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} from '../../services/productosService';

import {
    obtenerImagenesPorProducto,
    registrarImagen,
    actualizarImagen
} from '../../services/imagenesService';

import { subirImagenImgBB } from '../../services/imgbbService';

import { apiRequest } from '../../services/api';
const permiteSubirArchivo = Boolean(import.meta.env.VITE_IMGBB_API_KEY);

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

    const guardando = useRef(false);
    const stockOriginal = useRef(null);

    const cargarInventario = async () => {
        setLoading(true);
        setError('');
        try {
            const [expansionesData, tiposData, marcasData, productosData] = await Promise.all([
                apiRequest('/api/v1/expansiones'),
                apiRequest('/api/v1/tipos'),
                apiRequest('/api/v1/marcas'),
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
            idExpansion: String(expansiones[0]?.idExpansion ?? ''),
            idTipo: String(tipos[0]?.idTipo ?? ''),
            idMarca: String(marcas[0]?.idMarca ?? ''),
            image: '',
            description: ''
        });

        setImageFile(null);
        setImagePreview('');
        setEditingCardId(null);
    };

    const handleAddCard = async (e) => {
        e.preventDefault();
        if (guardando.current) return;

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

        if (Number(formData.price) <= 0 || (!Number.isInteger(Number(formData.stock || 0)) || Number(formData.stock || 0) < 0)) {
            alert('Revisa el precio y el stock ingresados.');
            return;
        }

        guardando.current = true;
        setSaving(true);
        setError('');

        let idGuardado = editingCardId;
        let datosGuardados = false;
        try {
            const vigente = editingCardId ? await obtenerProductoPorId(editingCardId) : null;
            const stockEditado = Number(formData.stock || 0);
            if (vigente && stockEditado !== stockOriginal.current && Number(vigente.stock) !== stockOriginal.current) {
                stockOriginal.current = Number(vigente.stock);
                setFormData(prev => ({ ...prev, stock: vigente.stock }));
                throw new Error('El stock cambió. Revisa el valor actualizado antes de guardar.');
            }
            let urlImagen = formData.image.trim();
            if (imageFile) urlImagen = await subirImagenImgBB(imageFile);
            if (urlImagen && !/^https?:\/\//i.test(urlImagen)) throw new Error('Ingresa una URL HTTP o HTTPS válida.');
            const producto = {
                nombre: formData.name.trim(),
                precio: Number(formData.price),
                stock: vigente && stockEditado === stockOriginal.current ? Number(vigente.stock) : stockEditado,
                descripcion: formData.description,
                activo: vigente?.activo ?? true,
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

            idGuardado = Number(idProducto);
            datosGuardados = true;
            setEditingCardId(idGuardado);
            stockOriginal.current = Number(producto.stock);
            setFormData(prev => ({ ...prev, stock: producto.stock, image: urlImagen }));
            setImageFile(null);
            setImagePreview('');
            if (urlImagen) {
                const imagenes = obtenerLista(await obtenerImagenesPorProducto(idGuardado));
                const principal = imagenes.find(img => img.principal) || imagenes[0];
                const datos = { url: urlImagen, principal: true, idProducto: idGuardado };
                if (!principal) await registrarImagen(datos);
                else if (principal.url !== urlImagen || !principal.principal) await actualizarImagen(principal.idImagen, datos);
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
                datosGuardados ? `Producto ${idGuardado} guardado. No se completó la imagen: ${err.message}. Puedes reintentar sin crear otro producto.` : (err.message || 'Ocurrió un error al guardar el producto.')
            );
        } finally {
            guardando.current = false;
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
            setError(err.status === 409 ? 'El producto tiene registros asociados. No se puede eliminar; utiliza la opción Desactivar.' : (err.message || 'No se pudo eliminar el producto.'));
        }
    };

    const cambiarActivo = async (card) => {
        if (guardando.current) return;
        guardando.current = true;
        try {
            const vigente = await obtenerProductoPorId(card.id);
            await actualizarProducto(card.id, { ...vigente, activo: !vigente.activo });
            await cargarInventario();
        } catch (err) { setError(err.message); }
        finally { guardando.current = false; }
    };

    const handleOpenCardModal = (card) => {
        setSelectedCardForModal(card);
        setShowCardModal(true);
    };

    const handleCloseCardModal = () => {
        setShowCardModal(false);
    };

    const handleEditCard = (card) => {
        if (guardando.current) return;
        stockOriginal.current = Number(card.stock);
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
                    <fieldset disabled={saving}>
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
                                        disabled={!permiteSubirArchivo || saving}
                                        className="form-control"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                    />

                                    <small className="text-secondary">
                                        {permiteSubirArchivo ? "Formatos JPG, PNG o WEBP. Máximo 5 MB." : "Sin clave ImgBB: utiliza una URL pública de imagen."}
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
                    </fieldset>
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
                                        onToggleActive={cambiarActivo}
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
