import { useEffect, useState, useMemo } from 'react'
import './Usuarios.css'
import { UsuariosService } from '../../api'
import { AdministracionService } from '../../api/administracion'
import type { Usuario, CrearUsuarioPayload } from '../../api'
import type { Role, Zona } from '../../api/administracion'

function SearchIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<circle cx="11" cy="11" r="7" />
			<path d="M21 21l-4.3-4.3" />
		</svg>
	)
}

function TrashIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<polyline points="3 6 5 6 21 6" />
			<path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
			<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
			<line x1="10" y1="11" x2="10" y2="17" />
			<line x1="14" y1="11" x2="14" y2="17" />
		</svg>
	)
}

function EditIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
			<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
		</svg>
	)
}

export default function Usuarios() {
	const [usuarios, setUsuarios] = useState<Usuario[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [query, setQuery] = useState('')
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editForm, setEditForm] = useState<Partial<Usuario> | null>(null)
	const [showCreateForm, setShowCreateForm] = useState(false)
	const [roles, setRoles] = useState<Role[]>([])
	const [zonas, setZonas] = useState<Zona[]>([])
	const [createForm, setCreateForm] = useState({
		nombres: '',
		apellidos: '',
		email: '',
		password: '',
		dni: '',
		telefono: '',
		direccion: '',
		rol: 'CLIENTE',
		rolId: undefined as number | undefined,
		zonaId: undefined as number | undefined,
	})

	useEffect(() => {
		const loadUsuarios = async () => {
			try {
				setLoading(true)
				const data = await UsuariosService.getUsuarios()
				// Filtrar solo clientes
				const clientes = data.filter((u) => u.rol === 'CLIENTE')
				setUsuarios(clientes)
				setError(null)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Error al cargar usuarios')
			} finally {
				setLoading(false)
			}
		}

		loadUsuarios()
	}, [])

	useEffect(() => {
		const loadRolesAndZonas = async () => {
			try {
				const [dataRoles, dataZonas] = await Promise.all([
					AdministracionService.getRoles(),
					AdministracionService.getZonas(),
				])
				setRoles(dataRoles)
				setZonas(dataZonas)

				const clienteRole = dataRoles.find((role) => role.nombre === 'CLIENTE')
				if (clienteRole) {
					setCreateForm((current) => ({ ...current, rolId: clienteRole.id }))
				}

				if (dataZonas && dataZonas.length) {
					setCreateForm((current) => ({ ...current, zonaId: dataZonas[0].id }))
				}
			} catch (err) {
				console.error(err)
			}
		}

		loadRolesAndZonas()
	}, [])

	const filteredClientes = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase()
		if (!normalizedQuery) return usuarios
		return usuarios.filter((u) => {
			const searchText = [u.nombres, u.apellidos, u.email, u.telefono || ''].join(' ').toLowerCase()
			return searchText.includes(normalizedQuery)
		})
	}, [usuarios, query])

	const clientesNormales = filteredClientes.filter((u) => !u.montoGastado || u.montoGastado < 1000)
	const clientesEspeciales = filteredClientes.filter((u) => u.montoGastado && u.montoGastado >= 1000)

	const handleDeleteUsuario = async (id: number) => {
		if (!window.confirm('¿Está seguro de que desea eliminar este cliente?')) return
		try {
			await UsuariosService.eliminarUsuario(id)
			setUsuarios((prev) => prev.filter((u) => u.id !== id))
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error al eliminar cliente')
		}
	}

	const handleEdit = (usuario: Usuario) => {
		setEditingId(usuario.id)
		setEditForm({ ...usuario })
	}

	const handleSaveEdit = async () => {
		if (!editingId || !editForm) return
		try {
			await UsuariosService.actualizarUsuario(editingId, editForm)
			setUsuarios((prev) =>
				prev.map((u) => (u.id === editingId ? { ...u, ...editForm } : u))
			)
			setEditingId(null)
			setEditForm(null)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error al actualizar cliente')
		}
	}

	const handleCancel = () => {
		setEditingId(null)
		setEditForm(null)
	}

	const handleCreateSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!createForm.nombres || !createForm.apellidos || !createForm.email || !createForm.password) {
			alert('Completa los campos obligatorios')
			return
		}

		if (!createForm.rolId) {
			alert('No se pudo determinar el rol del cliente. Intenta nuevamente.')
			return
		}

		try {
			const payload: CrearUsuarioPayload = {
				nombres: createForm.nombres,
				apellidos: createForm.apellidos,
				email: createForm.email,
				password: createForm.password,
				dni: createForm.dni,
				telefono: createForm.telefono,
				direccion: createForm.direccion,
					rol: createForm.rol,
					rolId: createForm.rolId,
					zonaId: createForm.zonaId,
				estado: 'ACTIVO',
			}
			await UsuariosService.crearUsuario(payload)
			setUsuarios((prev) => [...prev, { ...payload, id: Date.now(), rol: createForm.rol } as Usuario])
			setShowCreateForm(false)
			setCreateForm({
				nombres: '',
				apellidos: '',
				email: '',
				password: '',
				dni: '',
				telefono: '',
				direccion: '',
				rol: 'CLIENTE',
					rolId: roles.find((role) => role.nombre === 'CLIENTE')?.id,
					zonaId: zonas.find((z) => z.id === createForm.zonaId)?.id ?? zonas[0]?.id,
			})
			alert('Cliente creado correctamente')
		} catch (err) {
			alert('Error: ' + (err instanceof Error ? err.message : 'Error desconocido'))
		}
	}

	const clientesActivos = usuarios.filter((u) => u.estado === 'ACTIVO').length

	if (loading) {
		return <section className="admin-clients"><p>Cargando clientes...</p></section>
	}

	return (
		<section className="admin-clients">
			<header className="admin-clients__hero">
				<div>
					<p className="admin-clients__eyebrow">Gestión de clientes</p>
					<h1>Clientes de Kendall</h1>
					<p>
						Administra clientes normales y clientes especiales con beneficios de la plataforma.
					</p>
				</div>
			</header>

			{error && (
				<div style={{ padding: '10px', backgroundColor: '#fee', color: '#c33', marginBottom: '20px', borderRadius: '4px' }}>
					{error}
				</div>
			)}

			<div className="admin-clients__summary">
				<article>
					<span>Clientes Normales</span>
					<strong>{clientesNormales.length}</strong>
				</article>
				<article>
					<span>Clientes Especiales</span>
					<strong>{clientesEspeciales.length}</strong>
				</article>
				<article>
					<span>Activos</span>
					<strong>{clientesActivos}</strong>
				</article>
				<article>
					<span>Total</span>
					<strong>{usuarios.length}</strong>
				</article>
			</div>

			<label className="admin-employees__search">
				<SearchIcon />
				<input
					type="search"
					placeholder="Buscar por nombre, email o teléfono"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
				/>
			</label>

			<div style={{ marginBottom: '16px' }}>
				<button
					type="button"
					onClick={() => setShowCreateForm(!showCreateForm)}
					style={{
						padding: '10px 20px',
						backgroundColor: '#3b82f6',
						color: 'white',
						border: 'none',
						borderRadius: '6px',
						cursor: 'pointer',
						fontWeight: '600',
						fontSize: '0.95rem',
					}}
				>
					+ Crear nuevo cliente
				</button>
			</div>

			{showCreateForm && (
				<div style={{
					background: '#eff6ff',
					padding: '20px',
					borderRadius: '8px',
					marginBottom: '20px',
					border: '1px solid #93c5fd',
				}}>
					<h3 style={{ marginBottom: '15px' }}>Crear nuevo cliente</h3>
					<form onSubmit={handleCreateSubmit}>
						<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
							<input
								type="text"
								placeholder="Nombres"
								value={createForm.nombres}
								onChange={(e) => setCreateForm({ ...createForm, nombres: e.target.value })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							/>
							<input
								type="text"
								placeholder="Apellidos"
								value={createForm.apellidos}
								onChange={(e) => setCreateForm({ ...createForm, apellidos: e.target.value })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							/>
							<input
								type="email"
								placeholder="Email"
								value={createForm.email}
								onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							/>
							<input
								type="password"
								placeholder="Contraseña"
								value={createForm.password}
								onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							/>
							<input
								type="text"
								placeholder="Rol"
								value={createForm.rol}
								disabled
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f3f4f6', color: '#374151' }}
							/>
							<select
								value={createForm.zonaId ?? ''}
								onChange={(e) => setCreateForm({ ...createForm, zonaId: Number(e.target.value) })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							>
								<option value="">Seleccionar zona</option>
								{zonas.map((z) => (
									<option key={z.id} value={z.id}>{z.nombre}</option>
								))}
							</select>
							<input
								type="text"
								placeholder="DNI"
								value={createForm.dni}
								onChange={(e) => setCreateForm({ ...createForm, dni: e.target.value })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							/>
							<input
								type="tel"
								placeholder="Teléfono"
								value={createForm.telefono}
								onChange={(e) => setCreateForm({ ...createForm, telefono: e.target.value })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							/>
							<input
								type="text"
								placeholder="Dirección"
								value={createForm.direccion}
								onChange={(e) => setCreateForm({ ...createForm, direccion: e.target.value })}
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', gridColumn: '1 / -1' }}
							/>
						</div>
						<div style={{ display: 'flex', gap: '10px' }}>
							<button
								type="submit"
								style={{
									padding: '8px 16px',
									backgroundColor: '#3b82f6',
									color: 'white',
									border: 'none',
									borderRadius: '4px',
									cursor: 'pointer',
									fontWeight: '600',
								}}
							>
								Crear
							</button>
							<button
								type="button"
								onClick={() => setShowCreateForm(false)}
								style={{
									padding: '8px 16px',
									backgroundColor: '#999',
									color: 'white',
									border: 'none',
									borderRadius: '4px',
									cursor: 'pointer',
								}}
							>
								Cancelar
							</button>
						</div>
					</form>
				</div>
			)}

			<div>
				<h3 style={{ marginBottom: '10px', fontSize: '1.1rem', fontWeight: '600' }}>Clientes Normales ({clientesNormales.length})</h3>
				<div className="admin-clients__list">
					{clientesNormales.length === 0 ? (
						<p style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No hay clientes normales registrados</p>
					) : (
						clientesNormales.map((cliente) =>
							editingId === cliente.id && editForm ? (
								<article key={cliente.id} className="admin-clients__card" style={{ background: '#fffbf0' }}>
									<div style={{ padding: '15px' }}>
										<h3 style={{ marginBottom: '10px' }}>Editar cliente</h3>
										<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
											<input
												type="text"
												placeholder="Nombres"
												value={editForm.nombres || ''}
												onChange={(e) => setEditForm({ ...editForm, nombres: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="text"
												placeholder="Apellidos"
												value={editForm.apellidos || ''}
												onChange={(e) => setEditForm({ ...editForm, apellidos: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="email"
												placeholder="Email"
												value={editForm.email || ''}
												onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="tel"
												placeholder="Teléfono"
												value={editForm.telefono || ''}
												onChange={(e) => setEditForm({ ...editForm, telefono: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="text"
												placeholder="DNI"
												value={editForm.dni || ''}
												onChange={(e) => setEditForm({ ...editForm, dni: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<select
												value={editForm.estado || 'ACTIVO'}
												onChange={(e) => setEditForm({ ...editForm, estado: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											>
												<option value="ACTIVO">Activo</option>
												<option value="INACTIVO">Inactivo</option>
												<option value="BLOQUEADO">Bloqueado</option>
											</select>
											<select
												value={editForm.zonaId ?? ''}
												onChange={(e) => setEditForm({ ...editForm, zonaId: Number(e.target.value) })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											>
												<option value="">Seleccionar zona</option>
												{zonas.map((z) => (
													<option key={z.id} value={z.id}>{z.nombre}</option>
												))}
											</select>
										</div>
										<div style={{ display: 'flex', gap: '10px' }}>
											<button
												onClick={handleSaveEdit}
												style={{
													padding: '8px 16px',
													backgroundColor: '#10b981',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
													fontWeight: '600',
												}}
											>
												Guardar
											</button>
											<button
												onClick={handleCancel}
												style={{
													padding: '8px 16px',
													backgroundColor: '#999',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
												}}
											>
												Cancelar
											</button>
										</div>
									</div>
								</article>
							) : (
								<article key={cliente.id} className="admin-clients__card">
									<div className="admin-clients__card-top">
										<div>
											<h2>{cliente.nombres} {cliente.apellidos}</h2>
											<span>{cliente.email}</span>
											<span style={{ marginLeft: '10px', color: '#666' }}>Tel: {cliente.telefono || 'N/A'}</span>
										</div>
										<div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
											<span style={{ 
												padding: '5px 10px',
												backgroundColor: cliente.estado === 'ACTIVO' ? '#c8e6c9' : '#ffcdd2',
												color: cliente.estado === 'ACTIVO' ? '#2e7d32' : '#c62828',
												borderRadius: '4px',
												fontSize: '0.85em',
												fontWeight: '600'
											}}>
												{cliente.estado}
											</span>
										</div>
									</div>

									<div className="admin-clients__metrics">
										<div>
											<span>DNI</span>
											<strong>{cliente.dni || 'N/A'}</strong>
										</div>
										<div>
											<span>Monto Gastado</span>
											<strong>S/ {(cliente.montoGastado || 0).toFixed(2)}</strong>
										</div>
										<div style={{ display: 'flex', gap: '8px' }}>
											<button
												onClick={() => handleEdit(cliente)}
												style={{
													padding: '6px 12px',
													backgroundColor: '#3b82f6',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
													fontSize: '0.85em',
													display: 'flex',
													alignItems: 'center',
													gap: '4px',
												}}
											>
												<EditIcon /> Editar
											</button>
											<button
												onClick={() => handleDeleteUsuario(cliente.id)}
												style={{
													padding: '6px 12px',
													backgroundColor: '#ef4444',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
													fontSize: '0.85em',
													display: 'flex',
													alignItems: 'center',
													gap: '4px',
												}}
											>
												<TrashIcon /> Eliminar
											</button>
										</div>
									</div>
								</article>
							)
						)
					)}
				</div>
			</div>

			<div>
				<h3 style={{ marginBottom: '10px', fontSize: '1.1rem', fontWeight: '600' }}>⭐ Clientes Especiales ({clientesEspeciales.length})</h3>
				<div className="admin-clients__list">
					{clientesEspeciales.length === 0 ? (
						<p style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No hay clientes especiales registrados</p>
					) : (
						clientesEspeciales.map((cliente) =>
							editingId === cliente.id && editForm ? (
								<article key={cliente.id} className="admin-clients__card" style={{ background: '#fffbf0' }}>
									<div style={{ padding: '15px' }}>
										<h3 style={{ marginBottom: '10px' }}>Editar cliente especial</h3>
										<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
											<input
												type="text"
												placeholder="Nombres"
												value={editForm.nombres || ''}
												onChange={(e) => setEditForm({ ...editForm, nombres: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="text"
												placeholder="Apellidos"
												value={editForm.apellidos || ''}
												onChange={(e) => setEditForm({ ...editForm, apellidos: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="email"
												placeholder="Email"
												value={editForm.email || ''}
												onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="tel"
												placeholder="Teléfono"
												value={editForm.telefono || ''}
												onChange={(e) => setEditForm({ ...editForm, telefono: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<input
												type="text"
												placeholder="DNI"
												value={editForm.dni || ''}
												onChange={(e) => setEditForm({ ...editForm, dni: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											/>
											<select
												value={editForm.estado || 'ACTIVO'}
												onChange={(e) => setEditForm({ ...editForm, estado: e.target.value })}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											>
												<option value="ACTIVO">Activo</option>
												<option value="INACTIVO">Inactivo</option>
												<option value="BLOQUEADO">Bloqueado</option>
											</select>
										</div>
										<div style={{ display: 'flex', gap: '10px' }}>
											<button
												onClick={handleSaveEdit}
												style={{
													padding: '8px 16px',
													backgroundColor: '#10b981',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
													fontWeight: '600',
												}}
											>
												Guardar
											</button>
											<button
												onClick={handleCancel}
												style={{
													padding: '8px 16px',
													backgroundColor: '#999',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
												}}
											>
												Cancelar
											</button>
										</div>
									</div>
								</article>
							) : (
								<article key={cliente.id} className="admin-clients__card">
									<div className="admin-clients__card-top">
										<div>
											<h2>⭐ {cliente.nombres} {cliente.apellidos}</h2>
											<span>{cliente.email}</span>
											<span style={{ marginLeft: '10px', color: '#666' }}>Tel: {cliente.telefono || 'N/A'}</span>
										</div>
										<div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
											<span style={{ 
												padding: '5px 10px',
												backgroundColor: cliente.estado === 'ACTIVO' ? '#c8e6c9' : '#ffcdd2',
												color: cliente.estado === 'ACTIVO' ? '#2e7d32' : '#c62828',
												borderRadius: '4px',
												fontSize: '0.85em',
												fontWeight: '600'
											}}>
												{cliente.estado}
											</span>
										</div>
									</div>

									<div className="admin-clients__metrics">
										<div>
											<span>DNI</span>
											<strong>{cliente.dni || 'N/A'}</strong>
										</div>
										<div>
											<span>Monto Gastado</span>
											<strong>S/ {(cliente.montoGastado || 0).toFixed(2)}</strong>
										</div>
										<div style={{ display: 'flex', gap: '8px' }}>
											<button
												onClick={() => handleEdit(cliente)}
												style={{
													padding: '6px 12px',
													backgroundColor: '#3b82f6',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
													fontSize: '0.85em',
													display: 'flex',
													alignItems: 'center',
													gap: '4px',
												}}
											>
												<EditIcon /> Editar
											</button>
											<button
												onClick={() => handleDeleteUsuario(cliente.id)}
												style={{
													padding: '6px 12px',
													backgroundColor: '#ef4444',
													color: 'white',
													border: 'none',
													borderRadius: '4px',
													cursor: 'pointer',
													fontSize: '0.85em',
													display: 'flex',
													alignItems: 'center',
													gap: '4px',
												}}
											>
												<TrashIcon /> Eliminar
											</button>
										</div>
									</div>
								</article>
							)
						)
					)}
				</div>
			</div>
		</section>
	)
}
