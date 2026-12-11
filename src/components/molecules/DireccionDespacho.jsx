import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';

const inicial = { calle: '', numero: '', departamento: '', referencia: '', idComuna: '' };

export function DireccionDespacho({ onDisponibilidad, bloqueado }) {
  const [direccion, setDireccion] = useState(null);
  const [regiones, setRegiones] = useState([]);
  const [comunas, setComunas] = useState([]);
  const [region, setRegion] = useState('');
  const [datos, setDatos] = useState(inicial);
  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    onDisponibilidad(false);
    setCargando(true);
    setError('');
    Promise.all([apiRequest('/direcciones'), apiRequest('/regiones')])
      .then(([direcciones, lista]) => {
        if (!vigente) return;
        const actual = direcciones.find(d => d.activo !== false) || null;
        setDireccion(actual);
        setRegiones(lista);
        setEditando(!actual);
        onDisponibilidad(Boolean(actual));
      })
      .catch(e => { if (vigente) setError(e.message); })
      .finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [intento, onDisponibilidad]);

  useEffect(() => {
    let vigente = true;
    setComunas([]);
    if (region) {
      apiRequest(`/comunas/region/${region}`)
        .then(lista => { if (vigente) setComunas(lista); })
        .catch(e => { if (vigente) setError(e.message); });
    }
    return () => { vigente = false; };
  }, [region]);

  function cambiarCampo(event) {
    const { name, value } = event.target;
    setDatos(anterior => ({ ...anterior, [name]: value }));
  }

  async function guardar(event) {
    event.preventDefault();
    if (guardando || bloqueado) return;
    setError('');
    setGuardando(true);
    try {
      const nueva = await apiRequest('/direcciones', {
        method: 'POST',
        body: JSON.stringify({
          calle: datos.calle.trim(), numero: datos.numero.trim(),
          departamento: datos.departamento.trim() || null,
          referencia: datos.referencia.trim() || null,
          idComuna: Number(datos.idComuna),
        }),
      });
      setDireccion(nueva);
      setEditando(false);
      onDisponibilidad(Boolean(nueva?.idDireccion));
    } catch (e) {
      setError(e.message || 'No se pudo guardar la dirección.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="border border-secondary rounded p-3 mb-3">
      <h3 className="h5 text-warning">Dirección de despacho</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {cargando ? <p>Cargando dirección...</p> : !editando ? (
        direccion ? <>
          <p>{direccion.calle} {direccion.numero} {direccion.departamento || ''}</p>
          {direccion.referencia && <p>{direccion.referencia}</p>}
          <button type="button" className="btn btn-outline-light" disabled={bloqueado}
            onClick={() => { setDatos(inicial); setRegion(''); setEditando(true); onDisponibilidad(false); }}>
            Cambiar dirección
          </button>
        </> : <button type="button" className="btn btn-outline-light" onClick={() => setIntento(i => i + 1)}>Reintentar</button>
      ) : (
        <form onSubmit={guardar}>
          <fieldset disabled={guardando || bloqueado}>
            <label htmlFor="direccion-region" className="form-label">Región</label>
            <select id="direccion-region" className="form-select mb-2" value={region} required
              onChange={e => { setRegion(e.target.value); setDatos(d => ({ ...d, idComuna: '' })); }}>
              <option value="">Selecciona una región</option>
              {regiones.map(r => <option key={r.idRegion} value={r.idRegion}>{r.nombre}</option>)}
            </select>
            <label htmlFor="direccion-comuna" className="form-label">Comuna</label>
            <select id="direccion-comuna" name="idComuna" className="form-select mb-2" value={datos.idComuna} onChange={cambiarCampo} required disabled={!region || !comunas.length}>
              <option value="">Selecciona una comuna</option>
              {comunas.map(c => <option key={c.idComuna} value={c.idComuna}>{c.nombre}</option>)}
            </select>
            {[
              ['calle', 'Calle', 150, true], ['numero', 'Número', 20, true],
              ['departamento', 'Departamento (opcional)', 50, false],
              ['referencia', 'Referencia (opcional)', 255, false],
            ].map(([campo, etiqueta, maximo, obligatorio]) => (
              <div className="mb-2" key={campo}>
                <label htmlFor={`direccion-${campo}`} className="form-label">{etiqueta}</label>
                <input id={`direccion-${campo}`} name={campo} className="form-control" value={datos[campo]} onChange={cambiarCampo} maxLength={maximo} required={obligatorio} />
              </div>
            ))}
            <button type="submit" className="btn btn-warning me-2" disabled={!datos.idComuna || !datos.calle.trim() || !datos.numero.trim()}>
              {guardando ? 'Guardando...' : 'Guardar dirección'}
            </button>
            {direccion && <button type="button" className="btn btn-outline-light" onClick={() => { setEditando(false); onDisponibilidad(true); }}>Cancelar</button>}
          </fieldset>
        </form>
      )}
    </section>
  );
}
