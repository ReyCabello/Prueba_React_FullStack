import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { obtenerUsuarios, actualizarUsuario, actualizarRolUsuario, actualizarEstadoUsuario } from '../../services/usuariosService';

const roles = { 1: 'Administrador', 2: 'Cliente', 3: 'Vendedor' };

export function UsuariosManager() {
    const { usuario } = useAuth();
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [edicion, setEdicion] = useState(null);

    async function cargar() {
        setCargando(true);
        setError('');
        try { setUsuarios(await obtenerUsuarios()); }
        catch (e) { setError(e.message); }
        finally { setCargando(false); }
    }

    useEffect(() => { cargar(); }, []);

    async function ejecutar(operacion) {
        setGuardando(true);
        setError('');
        setMensaje('');
        try {
            const actualizado = await operacion();
            setUsuarios(lista => lista.map(u => u.idUsuario === actualizado.idUsuario ? actualizado : u));
            setMensaje('Usuario actualizado correctamente.');
            setEdicion(null);
        } catch (e) { setError(e.message); }
        finally { setGuardando(false); }
    }

    function guardarDatos(e) {
        e.preventDefault();
        if (guardando || !edicion) return;
        ejecutar(() => actualizarUsuario(edicion.idUsuario, { nombre: edicion.nombre.trim(), email: edicion.email.trim() }));
    }

    return (
        <section className="container py-4 text-light">
            <h1 className="text-warning">Administración de usuarios</h1>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
            <button className="btn btn-outline-warning mb-3" disabled={cargando || guardando} onClick={cargar}>Actualizar listado</button>
            {edicion && (
                <form className="card bg-dark text-light p-3 mb-3" onSubmit={guardarDatos}>
                    <h2 className="h5">Modificar usuario #{edicion.idUsuario}</h2>
                    <label htmlFor="nombreUsuario">Nombre</label>
                    <input id="nombreUsuario" className="form-control mb-2" required value={edicion.nombre} onChange={e => setEdicion({ ...edicion, nombre: e.target.value })} />
                    <label htmlFor="emailUsuario">Correo electrónico</label>
                    <input id="emailUsuario" type="email" className="form-control mb-3" required value={edicion.email} onChange={e => setEdicion({ ...edicion, email: e.target.value })} />
                    <div className="d-flex gap-2">
                        <button className="btn btn-warning" disabled={guardando}>Guardar</button>
                        <button type="button" className="btn btn-secondary" disabled={guardando} onClick={() => setEdicion(null)}>Cancelar</button>
                    </div>
                </form>
            )}
            {cargando ? <p>Cargando usuarios...</p> : (
                <div className="table-responsive">
                    <table className="table table-dark table-striped align-middle">
                        <thead><tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
                        <tbody>
                            {usuarios.map(u => {
                                const propia = Number(usuario?.idUsuario) === Number(u.idUsuario);
                                return <tr key={u.idUsuario}>
                                    <td>{u.idUsuario}</td><td>{u.nombre}{propia && ' (tu cuenta)'}</td><td>{u.email}</td>
                                    <td><select aria-label={`Rol de ${u.nombre}`} className="form-select" value={u.idRol} disabled={propia || guardando || !!edicion} onChange={e => {
                                        const idRol = Number(e.target.value);
                                        if (window.confirm(`¿Cambiar rol a ${roles[idRol]}?`)) ejecutar(() => actualizarRolUsuario(u.idUsuario, idRol));
                                    }}>{Object.entries(roles).map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}</select></td>
                                    <td>{u.activo ? 'Activo' : 'Inactivo'}</td>
                                    <td><div className="d-flex flex-wrap gap-2">
                                        <button className="btn btn-sm btn-warning" disabled={propia || guardando || !!edicion} onClick={() => { setEdicion({ ...u }); setMensaje(''); setError(''); }}>Modificar</button>
                                        <button className="btn btn-sm btn-outline-light" disabled={propia || guardando || !!edicion} onClick={() => {
                                            if (window.confirm(`¿${u.activo ? 'Desactivar' : 'Activar'} esta cuenta?`)) ejecutar(() => actualizarEstadoUsuario(u.idUsuario, !u.activo));
                                        }}>{u.activo ? 'Desactivar' : 'Activar'}</button>
                                    </div></td>
                                </tr>;
                            })}
                            {usuarios.length === 0 && <tr><td colSpan={6}>No hay usuarios para mostrar.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
