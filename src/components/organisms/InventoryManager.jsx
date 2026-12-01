
import { useState, useEffect } from 'react';
import { FormField } from '../molecules/FormField.jsx';
import { SelectFormField } from '../molecules/SelectFormField.jsx';
import { InventoryTableRow } from '../molecules/InventoryTableRow.jsx';
import CardDetailModal from '../molecules/CardDetailModal.jsx';
import Boton from '../atoms/Button.jsx';
import { obtenerInventarioCompartido } from '../../utils/inventario';

export function InventoryManager() {
  const [cards, setCards] = useState(() =>
    obtenerInventarioCompartido()
  );

  const [showCardModal, setShowCardModal] = useState(false);
  const [selectedCardForModal, setSelectedCardForModal] = useState(null);
  const [editingCardId, setEditingCardId] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock: '',
    rarity: 'Cortesano',
    image: '',
    description: ''
  });

  useEffect(() => {
    localStorage.setItem('cartas_inventario', JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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
    setFormData({
      ...formData,
      image: ''
    });
  };

  const handleAddCard = (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price) {
      alert('Completa el nombre y el precio de la carta.');
      return;
    }

    if (editingCardId) {
      setCards(cards.map((card) =>
        card.id === editingCardId
          ? {
              ...card,
              name: formData.name,
              price: Number(formData.price),
              stock: formData.stock !== '' ? Number(formData.stock) : 0,
              rarity: formData.rarity,
              image: formData.image || card.image,
              description: formData.description
            }
          : card
      ));

      setEditingCardId(null);
    } else {
      const newCard = {
        id: Date.now(),
        name: formData.name,
        price: Number(formData.price),
        stock: formData.stock !== '' ? Number(formData.stock) : 0,
        rarity: formData.rarity,
        image: formData.image || 'https://via.placeholder.com/150x210?text=Sin+Imagen',
        description: formData.description
      };

      setCards([...cards, newCard]);
    }

    setFormData({
      name: '',
      price: '',
      stock: '',
      rarity: 'Cortesano',
      image: '',
      description: ''
    });

    setImageFile(null);
    setImagePreview('');
  };

  const handleDeleteCard = (id) => {
    setCards(cards.filter(card => card.id !== id));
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
      stock: card.stock || '',
      rarity: card.rarity || 'Cortesano',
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

  const rarityOptions = [
    { value: 'Vasallo', label: 'Vasallo' },
    { value: 'Cortesano', label: 'Cortesano' },
    { value: 'Real', label: 'Real' },
    { value: 'Ultra Real', label: 'Ultra Real' },
    { value: 'Legendaria', label: 'Legendaria' }
  ];

  const currentImage = imagePreview || formData.image;

  return (
    <div className="container py-4">
      <div className="card bg-dark text-white p-4 mb-4 border-warning shadow">
        <h2 className="text-warning h4 mb-3">
          {editingCardId ? 'Editar Carta' : 'Agregar Nueva Carta'}
        </h2>

        <form onSubmit={handleAddCard}>
          <div className="row g-3">
            <div className="col-12 col-md-9">
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <FormField
                    label="Nombre de la Carta"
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
                    label="Stock Inicial"
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="Ej: 3"
                  />
                </div>

                <div className="col-12 col-md-4">
                  <SelectFormField
                    label="Raridad"
                    name="rarity"
                    options={rarityOptions}
                    value={formData.rarity}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <FormField
                    label="URL de la Imagen"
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
                    label="Habilidad / Descripción"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Escribe la habilidad de la carta..."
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
                    alt="Vista previa de la carta"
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
              texto={editingCardId ? 'Guardar Cambios' : 'Guardar en Inventario'}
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

        <div className="table-responsive">
          <table className="table table-dark table-hover align-middle m-0">
            <thead>
              <tr>
                <th style={{ width: '220px' }}>Carta</th>
                <th>Nombre</th>
                <th>Raridad</th>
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
      </div>

      <CardDetailModal
        show={showCardModal}
        handleClose={handleCloseCardModal}
        card={selectedCardForModal}
      />
    </div>
  );
}
