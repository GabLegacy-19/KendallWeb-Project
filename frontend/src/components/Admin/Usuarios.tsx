import { useEffect, useState } from 'react'
import './Usuarios.css'
import { UsuariosService } from '../../api'
import type { Usuario } from '../../api'

export default function Usuarios() {
	const [usuarios, setUsuarios] = useState<Usuario[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	useEffect(() => {
		const loadUsuarios = async () => {
			try {
				setLoading(true)
				const data = await UsuariosService.getUsuarios()
				setUsuarios(data)
				setError(null)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Error al cargar usuarios')
			} finally {
				setLoading(false)
			}
		}

		loadUsuarios()
	}, [])

	const handleDeleteUsuario = async (id: number) => {
		if (!window.confirm('¿Está seguro de que desea eliminar este usuario?')) return

		try {
			await UsuariosService.eliminarUsuario(id)
			setUsuarios((prev) => prev.filter((u) => u.id !== id))
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error al eliminar usuario')
		}
	}

	const usuariosActivos = usuarios.filter((u) => u.estado === 'ACTIVO').length
	const usuariosClientes = usuarios.filter((u) => u.rol === 'CLIENTE').length
	const usuariosEmpleados = usuarios.filter((u) => u.rol === 'EMPLEADO').length

	if (loading) {
		return <section className="admin-clients"><p>Cargando usuarios...</p></section>
	}

	return (
		<section className="admin-clients">
			<header className="admin-clients__hero">
				<div>
					<p className="admin-clients__eyebrow">Gestión de usuarios</p>
					<h1>Usuarios del sistema</h1>
					<p>
						Administra clientes, empleados y otros usuarios de la plataforma.
					</p>
				</div>
			</header>

			{error && (
				<div style={{ padding: '10px', backgroundColor: '#fee', color: '#c33', marginBottom: '20px' }}>
					{error}
				</div>
			)}

			<div className="admin-clients__summary">
				<article>
					<span>Clientes</span>
					<strong>{usuariosClientes}</strong>
				</article>
				<article>
					<span>Empleados</span>
					<strong>{usuariosEmpleados}</strong>
				</article>
				<article>
					<span>Activos</span>
					<strong>{usuariosActivos}</strong>
				</article>
				<article>
					<span>Total</span>
					<strong>{usuarios.length}</strong>
				</article>
			</div>

			<div className="admin-clients__layout">
				<div className="admin-clients__panel" style={{ flex: 1 }}>
					<div className="admin-clients__panel-header">
						<h2>Lista de usuarios</h2>
						<p>Todos los usuarios registrados en la plataforma</p>
					</div>
					<div className="admin-clients__list">
						{usuarios.length === 0 ? (
							<p style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No hay usuarios disponibles</p>
						) : (
							usuarios.map((usuario) => (
								<article key={usuario.id} className="admin-clients__card">
									<div className="admin-clients__card-top">
										<div>
											<h2>{usuario.nombres} {usuario.apellidos}</h2>
											<span>{usuario.email}</span>
											<span style={{ marginLeft: '10px', color: '#666' }}>ID: {usuario.id}</span>
										</div>
										<div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
											<span style={{ 
												padding: '5px 10px',
												backgroundColor: usuario.rol === 'ADMIN' ? '#e3f2fd' : usuario.rol === 'EMPLEADO' ? '#f3e5f5' : '#e8f5e9',
												color: usuario.rol === 'ADMIN' ? '#1976d2' : usuario.rol === 'EMPLEADO' ? '#7b1fa2' : '#388e3c',
												borderRadius: '4px',
												fontSize: '0.85em'
												}}>
												{usuario.rol}
											</span>
											<span style={{ 
												padding: '5px 10px',
												backgroundColor: usuario.estado === 'ACTIVO' ? '#c8e6c9' : '#ffcdd2',
												color: usuario.estado === 'ACTIVO' ? '#2e7d32' : '#c62828',
												borderRadius: '4px',
												fontSize: '0.85em'
												}}>
												{usuario.estado}
											</span>
										</div>
									</div>

									<div className="admin-clients__metrics">
										<div>
											<span>Email</span>
											<strong>{usuario.email}</strong>
										</div>
										<div>
											<span>Teléfono</span>
											<strong>{usuario.telefono || 'N/A'}</strong>
										</div>
										<div>
											<span>Cédula</span>
											<strong>{usuario.dni || usuario.cedula || 'N/A'}</strong>
										</div>
										<div>
											<button
												onClick={() => handleDeleteUsuario(usuario.id)}
												style={{
													padding: '5px 15px',
													backgroundColor: '#f44336',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
													fontSize: '0.85em'
												}}
											>
												Eliminar
											</button>
										</div>
									</div>
								</article>
							))
						)}
					</div>
				</div>
		</div>
	</section>
)}
