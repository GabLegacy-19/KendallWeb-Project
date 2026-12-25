import { useEffect, useState, useMemo } from 'react'
import './Usuarios.css'
import { UsuariosService } from '../../api'
import { AdministracionService } from '../../api/administracion'
import type { Usuario, CrearUsuarioPayload } from '../../api'
import type { Role, Zona } from '../../api/administracion'
import { formatDate } from './adminData'
import { ICheck, IEdit, IEye, IPlus, ISearch, ITrash, IUsers, IX } from './figmaIcons'

const ESPECIAL_THRESHOLD = 1000

const getInitials = (nombres?: string, apellidos?: string) => {
	const source = `${nombres || ''} ${apellidos || ''}`.trim()
	if (!source) return 'CL'
	return source
		.split(' ')
		.slice(0, 2)
		.map((chunk) => chunk[0])
		.join('')
		.toUpperCase()
}

const getClientCode = (id: number, index: number) => {
	const seed = id > 0 && id < 9999 ? id : index + 1
	return `CLI-${String(seed).padStart(3, '0')}`
}

const isClienteEspecial = (usuario: Usuario) => Number(usuario.montoGastado || 0) >= ESPECIAL_THRESHOLD

type FormState = {
	nombres: string
	apellidos: string
	email: string
	password: string
	dni: string
	telefono: string
	direccion: string
	rol: string
	rolId: number | undefined
	zonaId: number | undefined
}

export default function Usuarios() {
	const [usuarios, setUsuarios] = useState<Usuario[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [query, setQuery] = useState('')
	const [statusFilter, setStatusFilter] = useState<'TODOS' | 'ACTIVO' | 'INACTIVO'>('TODOS')
	const [activeTab, setActiveTab] = useState<'normal' | 'especial'>('normal')
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editForm, setEditForm] = useState<Partial<Usuario> | null>(null)
	const [showCreateForm, setShowCreateForm] = useState(false)
	const [roles, setRoles] = useState<Role[]>([])
	const [zonas, setZonas] = useState<Zona[]>([])
	const [createForm, setCreateForm] = useState<FormState>({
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

	const clientesNormales = useMemo(
		() => filteredClientes.filter((u) => !isClienteEspecial(u)),
		[filteredClientes],
	)
	const clientesEspeciales = useMemo(
		() => filteredClientes.filter((u) => isClienteEspecial(u)),
		[filteredClientes],
	)

	const visibleClientes = useMemo(() => {
		const byTab = activeTab === 'especial' ? clientesEspeciales : clientesNormales
		if (statusFilter === 'TODOS') {
			return byTab
		}
		return byTab.filter((cliente) => cliente.estado === statusFilter)
	}, [activeTab, clientesEspeciales, clientesNormales, statusFilter])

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
		setShowCreateForm(false)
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
		setError(null)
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
				setEditingId(null)
				setEditForm(null)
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
			setError(null)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error creando cliente')
		}
	}

	const clientesActivos = usuarios.filter((u) => u.estado === 'ACTIVO').length
	const clientesInactivos = usuarios.filter((u) => u.estado !== 'ACTIVO').length

	const handleViewUsuario = (cliente: Usuario, index: number) => {
		alert(
			[
				`Cliente: ${cliente.nombres} ${cliente.apellidos}`,
				`Código: ${getClientCode(cliente.id, index)}`,
				`Correo: ${cliente.email}`,
				`Teléfono: ${cliente.telefono || 'No registrado'}`,
				`Estado: ${cliente.estado || 'N/A'}`,
			].join('\n'),
		)
	}

	if (loading) {
		return (
			<section className="admin-clients">
				<div className="alert alert-light border mb-0">Cargando clientes...</div>
			</section>
		)
	}

	return (
		<section className="admin-clients">
			{error && (
				<div className="alert alert-danger mb-0" role="alert">
					{error}
				</div>
			)}

			<div className="admin-clients__kpi-grid">
				<article className="admin-clients__kpi admin-clients__kpi--clients">
					<div className="admin-clients__kpi-icon">
						<IUsers s={18} />
					</div>
					<div>
						<span>Total clientes</span>
						<strong>{usuarios.length}</strong>
						<small>Registrados</small>
					</div>
				</article>
				<article className="admin-clients__kpi admin-clients__kpi--special">
					<div className="admin-clients__kpi-icon">
						<IUsers s={18} />
					</div>
					<div>
						<span>Clientes especiales</span>
						<strong>{clientesEspeciales.length}</strong>
						<small>Cuentas corporativas</small>
					</div>
				</article>
				<article className="admin-clients__kpi admin-clients__kpi--active">
					<div className="admin-clients__kpi-icon">
						<ICheck s={16} />
					</div>
					<div>
						<span>Activos</span>
						<strong>{clientesActivos}</strong>
						<small>{usuarios.length > 0 ? `${Math.round((clientesActivos / usuarios.length) * 100)}% del total` : '0% del total'}</small>
					</div>
				</article>
				<article className="admin-clients__kpi admin-clients__kpi--inactive">
					<div className="admin-clients__kpi-icon">
						<IX s={16} />
					</div>
					<div>
						<span>Inactivos</span>
						<strong>{clientesInactivos}</strong>
						<small>{usuarios.length > 0 ? `${Math.round((clientesInactivos / usuarios.length) * 100)}% del total` : '0% del total'}</small>
					</div>
				</article>
			</div>

			<section className="admin-clients__panel">
				<header className="admin-clients__panel-head">
					<div className="admin-clients__panel-title">
						<span className="admin-clients__panel-dot" />
						<h2>Clientes de Kendall</h2>
					</div>
					<button
						type="button"
						className="btn btn-success admin-clients__create-btn"
						onClick={() => {
							setShowCreateForm((prev) => !prev)
							setEditingId(null)
							setEditForm(null)
						}}
					>
						<IPlus s={14} />
						<span>{showCreateForm ? 'Cerrar formulario' : 'Nuevo cliente'}</span>
					</button>
				</header>

				<div className="admin-clients__filters">
					<label className="admin-clients__search">
						<ISearch s={18} />
						<input
							type="search"
							placeholder="Buscar por nombre, email o teléfono"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
						/>
					</label>
					<select
						className="form-select admin-clients__select"
						value={statusFilter}
						onChange={(event) => setStatusFilter(event.target.value as 'TODOS' | 'ACTIVO' | 'INACTIVO')}
					>
						<option value="TODOS">Todos</option>
						<option value="ACTIVO">Activos</option>
						<option value="INACTIVO">Inactivos</option>
					</select>
				</div>

				<div className="admin-clients__tabs" role="tablist" aria-label="Tipo de clientes">
					<button
						type="button"
						className={`admin-clients__tab ${activeTab === 'normal' ? 'admin-clients__tab--active' : ''}`}
						onClick={() => setActiveTab('normal')}
					>
						<span>Clientes normales</span>
						<strong>{clientesNormales.length}</strong>
					</button>
					<button
						type="button"
						className={`admin-clients__tab ${activeTab === 'especial' ? 'admin-clients__tab--active' : ''}`}
						onClick={() => setActiveTab('especial')}
					>
						<span>Clientes especiales</span>
						<strong>{clientesEspeciales.length}</strong>
					</button>
				</div>

				{showCreateForm && (
					<section className="admin-clients__form-card">
						<h3>Crear nuevo cliente</h3>
						<form className="row g-3" onSubmit={handleCreateSubmit}>
							<div className="col-md-6">
								<input
									type="text"
									className="form-control"
									placeholder="Nombres"
									value={createForm.nombres}
									onChange={(e) => setCreateForm({ ...createForm, nombres: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="text"
									className="form-control"
									placeholder="Apellidos"
									value={createForm.apellidos}
									onChange={(e) => setCreateForm({ ...createForm, apellidos: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="email"
									className="form-control"
									placeholder="Email"
									value={createForm.email}
									onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="password"
									className="form-control"
									placeholder="Contraseña"
									value={createForm.password}
									onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="text"
									className="form-control"
									placeholder="DNI"
									value={createForm.dni}
									onChange={(e) => setCreateForm({ ...createForm, dni: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="tel"
									className="form-control"
									placeholder="Teléfono"
									value={createForm.telefono}
									onChange={(e) => setCreateForm({ ...createForm, telefono: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<select
									className="form-select"
									value={createForm.zonaId ?? ''}
									onChange={(e) => setCreateForm({ ...createForm, zonaId: Number(e.target.value) })}
								>
									<option value="">Seleccionar zona</option>
									{zonas.map((z) => (
										<option key={z.id} value={z.id}>{z.nombre}</option>
									))}
								</select>
							</div>
							<div className="col-12">
								<input
									type="text"
									className="form-control"
									placeholder="Dirección"
									value={createForm.direccion}
									onChange={(e) => setCreateForm({ ...createForm, direccion: e.target.value })}
								/>
							</div>
							<div className="col-12 d-flex gap-2 justify-content-end">
								<button type="button" className="btn btn-outline-secondary" onClick={() => setShowCreateForm(false)}>Cancelar</button>
								<button type="submit" className="btn btn-success">Crear cliente</button>
							</div>
						</form>
					</section>
				)}

				{editingId && editForm && (
					<section className="admin-clients__form-card admin-clients__form-card--edit">
						<h3>Editar cliente</h3>
						<div className="row g-3">
							<div className="col-md-6">
								<input
									type="text"
									className="form-control"
									placeholder="Nombres"
									value={editForm.nombres || ''}
									onChange={(e) => setEditForm({ ...editForm, nombres: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="text"
									className="form-control"
									placeholder="Apellidos"
									value={editForm.apellidos || ''}
									onChange={(e) => setEditForm({ ...editForm, apellidos: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="email"
									className="form-control"
									placeholder="Email"
									value={editForm.email || ''}
									onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
								/>
							</div>
							<div className="col-md-6">
								<input
									type="tel"
									className="form-control"
									placeholder="Teléfono"
									value={editForm.telefono || ''}
									onChange={(e) => setEditForm({ ...editForm, telefono: e.target.value })}
								/>
							</div>
							<div className="col-md-4">
								<input
									type="text"
									className="form-control"
									placeholder="DNI"
									value={editForm.dni || ''}
									onChange={(e) => setEditForm({ ...editForm, dni: e.target.value })}
								/>
							</div>
							<div className="col-md-4">
								<select
									className="form-select"
									value={editForm.estado || 'ACTIVO'}
									onChange={(e) => setEditForm({ ...editForm, estado: e.target.value })}
								>
									<option value="ACTIVO">Activo</option>
									<option value="INACTIVO">Inactivo</option>
									<option value="BLOQUEADO">Bloqueado</option>
								</select>
							</div>
							<div className="col-md-4">
								<select
									className="form-select"
									value={editForm.zonaId ?? ''}
									onChange={(e) => setEditForm({ ...editForm, zonaId: Number(e.target.value) })}
								>
									<option value="">Seleccionar zona</option>
									{zonas.map((z) => (
										<option key={z.id} value={z.id}>{z.nombre}</option>
									))}
								</select>
							</div>
							<div className="col-12 d-flex gap-2 justify-content-end">
								<button type="button" className="btn btn-outline-secondary" onClick={handleCancel}>Cancelar</button>
								<button type="button" className="btn btn-success" onClick={handleSaveEdit}>Guardar cambios</button>
							</div>
						</div>
					</section>
				)}

				<div className="table-responsive admin-clients__table-wrap">
					<table className="table admin-clients__table align-middle mb-0">
						<thead>
							<tr>
								<th>Cliente</th>
								<th>Contacto</th>
								<th>Tipo</th>
								<th>Estado</th>
								<th>Registro</th>
								<th>Acciones</th>
							</tr>
						</thead>
						<tbody>
							{visibleClientes.length === 0 ? (
								<tr>
									<td colSpan={6}>
										<div className="admin-clients__empty">No hay clientes para el filtro seleccionado.</div>
									</td>
								</tr>
							) : (
								visibleClientes.map((cliente, index) => {
									const special = isClienteEspecial(cliente)
									const isActive = cliente.estado === 'ACTIVO'
									return (
										<tr key={cliente.id}>
											<td>
												<div className="admin-clients__person">
													<span className="admin-clients__avatar">{getInitials(cliente.nombres, cliente.apellidos)}</span>
													<div>
														<strong>{cliente.nombres} {cliente.apellidos}</strong>
														<small>{getClientCode(cliente.id, index)}</small>
													</div>
												</div>
											</td>
											<td>
												<div className="admin-clients__contact">
													<strong>{cliente.email}</strong>
													<small>{cliente.telefono || 'Sin teléfono'}</small>
												</div>
											</td>
											<td>
												<span className={`admin-clients__badge ${special ? 'admin-clients__badge--special' : 'admin-clients__badge--normal'}`}>
													{special ? 'Especial' : 'Normal'}
												</span>
											</td>
											<td>
												<span className={`admin-clients__badge ${isActive ? 'admin-clients__badge--active' : 'admin-clients__badge--inactive'}`}>
													{isActive ? 'Activo' : 'Inactivo'}
												</span>
											</td>
											<td>{formatDate(cliente.creadoEn) || '--'}</td>
											<td>
												<div className="admin-clients__actions">
													<button
														type="button"
														className="admin-clients__action-btn admin-clients__action-btn--view"
														onClick={() => handleViewUsuario(cliente, index)}
														title="Ver"
													>
														<IEye s={13} />
													</button>
													<button
														type="button"
														className="admin-clients__action-btn admin-clients__action-btn--edit"
														onClick={() => handleEdit(cliente)}
														title="Editar"
													>
														<IEdit s={13} />
													</button>
													<button
														type="button"
														className="admin-clients__action-btn admin-clients__action-btn--delete"
														onClick={() => handleDeleteUsuario(cliente.id)}
														title="Eliminar"
													>
														<ITrash s={13} />
													</button>
												</div>
											</td>
										</tr>
									)
								})
							)}
						</tbody>
					</table>
				</div>
			</section>
		</section>
	)
}
