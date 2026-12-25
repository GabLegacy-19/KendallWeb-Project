import { useEffect, useMemo, useState } from 'react'
import './Empleados.css'
import { formatDate } from './adminData'
import { UsuariosService } from '../../api'
import { AdministracionService } from '../../api/administracion'
import type { Usuario, CrearUsuarioPayload } from '../../api'
import type { Role, Zona } from '../../api/administracion'
import { ICheck, IEdit, IEye, IPlus, ISearch, ITrash, IUsers, IX } from './figmaIcons'

const employeeInitials = (name: string) =>
	name
		.split(' ')
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase()

const ROWS_PER_PAGE = 5

const roleToneClass: Record<string, string> = {
	ADMIN: 'admin-employees__pill--amber',
	EMPLEADO: 'admin-employees__pill--blue',
	VENDEDOR: 'admin-employees__pill--green',
	REPARTIDOR: 'admin-employees__pill--blue',
	TECNICO: 'admin-employees__pill--purple',
	ALMACEN: 'admin-employees__pill--gray',
}

function getEmployeeCode(employee: Usuario, index: number) {
	if (typeof employee.id === 'number' && employee.id > 0 && employee.id < 9999) {
		const prefix = employee.rol === 'ADMIN' ? 'ADM' : 'EMP'
		return `${prefix}-${String(employee.id).padStart(3, '0')}`
	}

	const prefix = employee.rol === 'ADMIN' ? 'ADM' : 'EMP'
	return `${prefix}-${String(index + 1).padStart(3, '0')}`
}

export default function Empleados() {
	const [employeeList, setEmployeeList] = useState<Usuario[]>([])
	const [query, setQuery] = useState('')
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editForm, setEditForm] = useState<Partial<Usuario> | null>(null)
	const [showCreateForm, setShowCreateForm] = useState(false)
	const [roleFilter, setRoleFilter] = useState<'TODOS' | 'EMPLEADO' | 'ADMIN'>('TODOS')
	const [statusFilter, setStatusFilter] = useState<'TODOS' | 'ACTIVO' | 'INACTIVO'>('TODOS')
	const [page, setPage] = useState(1)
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
		rol: 'EMPLEADO',
		rolId: undefined as number | undefined,
		zonaId: undefined as number | undefined,
	})

	useEffect(() => {
		async function loadEmployees() {
			try {
				// Cargar tanto EMPLEADO como ADMIN
				const empleados = await UsuariosService.getUsuariosPorRol('EMPLEADO')
				const admins = await UsuariosService.getUsuariosPorRol('ADMIN')
				const allStaff = [...(empleados || []), ...(admins || [])]
				setEmployeeList(allStaff)
			} catch (err) {
				console.error('Error loading staff:', err)
			}
		}

		loadEmployees()
	}, [])

	useEffect(() => {
		const loadRoles = async () => {
			try {
				const [dataRoles, dataZonas] = await Promise.all([
					AdministracionService.getRoles(),
					AdministracionService.getZonas(),
				])
				setRoles(dataRoles)
				setZonas(dataZonas)

				const employeeRole = dataRoles.find((role) => role.nombre === 'EMPLEADO')
				if (employeeRole) {
					setCreateForm((current) => ({ ...current, rolId: employeeRole.id }))
				}

				if (dataZonas && dataZonas.length) {
					setCreateForm((current) => ({ ...current, zonaId: dataZonas[0].id }))
				}
			} catch (err) {
				console.error('Error loading roles/zones:', err)
			}
		}

		loadRoles()
	}, [])

	const filteredEmployees = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase()

		return employeeList.filter((employee) => {
			const matchesQuery = !normalizedQuery || (() => {
			const searchableText = [
				employee.nombres,
				employee.apellidos,
				employee.email,
				employee.estado,
				employee.rol,
			].join(' ').toLowerCase()
			return searchableText.includes(normalizedQuery)
			})()

			const matchesRole = roleFilter === 'TODOS' || employee.rol === roleFilter
			const matchesStatus = statusFilter === 'TODOS' || employee.estado === statusFilter

			return matchesQuery && matchesRole && matchesStatus
		})
	}, [employeeList, query, roleFilter, statusFilter])

	const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / ROWS_PER_PAGE))

	const paginatedEmployees = useMemo(() => {
		const start = (page - 1) * ROWS_PER_PAGE
		return filteredEmployees.slice(start, start + ROWS_PER_PAGE)
	}, [filteredEmployees, page])

	useEffect(() => {
		setPage(1)
	}, [query, roleFilter, statusFilter])

	useEffect(() => {
		if (page > totalPages) {
			setPage(totalPages)
		}
	}, [page, totalPages])

	const activeEmployees = employeeList.filter((employee) => employee.estado === 'ACTIVO').length
	const inactiveEmployees = employeeList.filter((employee) => employee.estado !== 'ACTIVO').length
	const adminCount = employeeList.filter((e) => e.rol === 'ADMIN').length
	const empleadoCount = employeeList.filter((e) => e.rol === 'EMPLEADO').length

	const handleDelete = async (id: number) => {
		const employee = employeeList.find((item) => item.id === id)
		if (!employee) {
			return
		}

		if (confirm(`¿Eliminar a ${employee.nombres} del personal?`)) {
			try {
				await UsuariosService.eliminarUsuario(id)
				setEmployeeList((current) => current.filter((item) => item.id !== id))
			} catch (err) {
				alert('Error al eliminar: ' + (err instanceof Error ? err.message : 'Error desconocido'))
			}
		}
	}

	const handleEdit = (employee: Usuario) => {
		setEditingId(employee.id)
		setEditForm({ ...employee })
	}

	const handleSaveEdit = async () => {
		if (!editingId || !editForm) return
		try {
			await UsuariosService.actualizarUsuario(editingId, editForm)
			setEmployeeList((prev) =>
				prev.map((e) => (e.id === editingId ? { ...e, ...editForm } : e))
			)
			setEditingId(null)
			setEditForm(null)
		} catch (err) {
			alert('Error al actualizar: ' + (err instanceof Error ? err.message : 'Error desconocido'))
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
			alert('No se pudo determinar el rol del usuario. Intenta nuevamente.')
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
			setEmployeeList((prev) => [...prev, { ...payload, id: Date.now() } as Usuario])
			setShowCreateForm(false)
			setCreateForm({
				nombres: '',
				apellidos: '',
				email: '',
				password: '',
				dni: '',
				telefono: '',
				direccion: '',
				rol: 'EMPLEADO',
					rolId: roles.find((role) => role.nombre === 'EMPLEADO')?.id,
					zonaId: zonas.find((z) => z.id === createForm.zonaId)?.id ?? zonas[0]?.id,
			})
			alert('Empleado creado correctamente')
		} catch (err) {
			alert('Error: ' + (err instanceof Error ? err.message : 'Error desconocido'))
		}
	}

	return (
		<section className="admin-employees">
			<div className="admin-employees__kpis">
				<article className="admin-employees__kpi admin-employees__kpi--green">
					<div className="admin-employees__kpi-icon">
						<i className="bi bi-person-badge" aria-hidden="true" />
					</div>
					<div>
						<span>EMPLEADOS</span>
						<strong>{empleadoCount}</strong>
					</div>
				</article>
				<article className="admin-employees__kpi admin-employees__kpi--purple">
					<div className="admin-employees__kpi-icon">
						<i className="bi bi-shield-check" aria-hidden="true" />
					</div>
					<div>
						<span>ADMINISTRADORES</span>
						<strong>{adminCount}</strong>
					</div>
				</article>
				<article className="admin-employees__kpi admin-employees__kpi--blue">
					<div className="admin-employees__kpi-icon">
						<i className="bi bi-check2-circle" aria-hidden="true" />
					</div>
					<div>
						<span>ACTIVOS</span>
						<strong>{activeEmployees}</strong>
					</div>
				</article>
				<article className="admin-employees__kpi admin-employees__kpi--red">
					<div className="admin-employees__kpi-icon">
						<i className="bi bi-slash-circle" aria-hidden="true" />
					</div>
					<div>
						<span>INACTIVOS</span>
						<strong>{inactiveEmployees}</strong>
					</div>
				</article>
				<article className="admin-employees__kpi admin-employees__kpi--amber">
					<div className="admin-employees__kpi-icon">
						<IUsers s={18} />
					</div>
					<div>
						<span>PERSONAL TOTAL</span>
						<strong>{employeeList.length}</strong>
					</div>
				</article>
			</div>

			<section className="admin-employees__panel">
				<div className="admin-employees__panel-header">
					<div className="admin-employees__panel-title">
						<span className="admin-employees__dot" aria-hidden="true" />
						<IUsers s={17} />
						<h3>Personal registrado</h3>
					</div>
					<button
						type="button"
						className="admin-employees__create-btn"
						onClick={() => setShowCreateForm(!showCreateForm)}
					>
						<IPlus s={14} />
						<span>{showCreateForm ? 'Cerrar formulario' : 'Nuevo usuario'}</span>
					</button>
				</div>

				{showCreateForm && (
					<form className="admin-employees__editor" onSubmit={handleCreateSubmit}>
						<h4>Crear nuevo usuario</h4>
						<div className="admin-employees__editor-grid admin-employees__editor-grid--create">
							<input
								type="text"
								placeholder="Nombres"
								value={createForm.nombres}
								onChange={(e) => setCreateForm({ ...createForm, nombres: e.target.value })}
							/>
							<input
								type="text"
								placeholder="Apellidos"
								value={createForm.apellidos}
								onChange={(e) => setCreateForm({ ...createForm, apellidos: e.target.value })}
							/>
							<input
								type="email"
								placeholder="Correo"
								value={createForm.email}
								onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
							/>
							<input
								type="password"
								placeholder="Contraseña"
								value={createForm.password}
								onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
							/>
							<input
								type="text"
								placeholder="DNI"
								value={createForm.dni}
								onChange={(e) => setCreateForm({ ...createForm, dni: e.target.value })}
							/>
							<input
								type="tel"
								placeholder="Teléfono"
								value={createForm.telefono}
								onChange={(e) => setCreateForm({ ...createForm, telefono: e.target.value })}
							/>
							<input
								type="text"
								placeholder="Dirección"
								value={createForm.direccion}
								onChange={(e) => setCreateForm({ ...createForm, direccion: e.target.value })}
								className="admin-employees__editor-span"
							/>
							<select
								value={createForm.rol}
								onChange={(e) => {
									const selectedRole = roles.find((role) => role.nombre === e.target.value)
									setCreateForm({
										...createForm,
										rol: e.target.value,
										rolId: selectedRole?.id,
									})
								}}
							>
								<option value="EMPLEADO">Empleado</option>
								<option value="ADMIN">Administrador</option>
							</select>
							<select
								value={createForm.zonaId ?? ''}
								onChange={(e) => setCreateForm({ ...createForm, zonaId: Number(e.target.value) })}
							>
								<option value="">Seleccionar zona</option>
								{zonas.map((z) => (
									<option key={z.id} value={z.id}>{z.nombre}</option>
								))}
							</select>
						</div>
						<div className="admin-employees__editor-actions">
							<button type="button" className="btn btn-outline-secondary" onClick={() => setShowCreateForm(false)}>
								<IX s={13} />
								<span>Cancelar</span>
							</button>
							<button type="submit" className="btn btn-success">
								<ICheck s={13} />
								<span>Crear</span>
							</button>
						</div>
					</form>
				)}

				<div className="admin-employees__filters">
					<label className="admin-employees__search">
						<ISearch s={16} />
						<input
							type="search"
							placeholder="Buscar..."
							value={query}
							onChange={(event) => setQuery(event.target.value)}
						/>
					</label>

					<select className="admin-employees__select" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as 'TODOS' | 'EMPLEADO' | 'ADMIN')}>
						<option value="TODOS">Todos</option>
						<option value="EMPLEADO">Empleados</option>
						<option value="ADMIN">Administradores</option>
					</select>

					<select className="admin-employees__select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'TODOS' | 'ACTIVO' | 'INACTIVO')}>
						<option value="TODOS">Todos</option>
						<option value="ACTIVO">Activos</option>
						<option value="INACTIVO">Inactivos</option>
					</select>
				</div>

				<div className="admin-employees__table-wrap">
					<table className="admin-employees__table">
						<thead>
							<tr>
								<th>PERSONAL</th>
								<th>ID</th>
								<th>CORREO</th>
								<th>ROL</th>
								<th>TELÉFONO</th>
								<th>ESTADO</th>
								<th>REGISTRO</th>
								<th>ACCIONES</th>
							</tr>
						</thead>
						<tbody>
							{paginatedEmployees.length === 0 ? (
								<tr>
									<td colSpan={8} className="admin-employees__empty">No hay resultados para los filtros seleccionados.</td>
								</tr>
							) : paginatedEmployees.map((employee, index) =>
							editingId === employee.id && editForm ? (
								<tr key={employee.id}>
									<td colSpan={8} className="admin-employees__edit-cell">
										<form className="admin-employees__editor" onSubmit={(event) => { event.preventDefault(); handleSaveEdit() }}>
											<h4>Editar {employee.rol === 'ADMIN' ? 'administrador' : 'empleado'}</h4>
											<div className="admin-employees__editor-grid">
												<input
													type="text"
													placeholder="Nombres"
													value={editForm.nombres || ''}
													onChange={(e) => setEditForm({ ...editForm, nombres: e.target.value })}
												/>
												<input
													type="text"
													placeholder="Apellidos"
													value={editForm.apellidos || ''}
													onChange={(e) => setEditForm({ ...editForm, apellidos: e.target.value })}
												/>
												<input
													type="email"
													placeholder="Correo"
													value={editForm.email || ''}
													onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
												/>
												<input
													type="tel"
													placeholder="Teléfono"
													value={editForm.telefono || ''}
													onChange={(e) => setEditForm({ ...editForm, telefono: e.target.value })}
												/>
												<input
													type="text"
													placeholder="DNI"
													value={editForm.dni || ''}
													onChange={(e) => setEditForm({ ...editForm, dni: e.target.value })}
												/>
												<select
													value={editForm.rol || 'EMPLEADO'}
													onChange={(e) => {
														const sel = roles.find((r) => r.nombre === e.target.value)
														setEditForm({ ...editForm, rol: e.target.value, rolId: sel?.id })
													}}
												>
													<option value="EMPLEADO">Empleado</option>
													<option value="ADMIN">Administrador</option>
												</select>
												<select
													value={editForm.zonaId ?? ''}
													onChange={(e) => setEditForm({ ...editForm, zonaId: Number(e.target.value) })}
												>
													<option value="">Seleccionar zona</option>
													{zonas.map((z) => (
														<option key={z.id} value={z.id}>{z.nombre}</option>
													))}
												</select>
												<select
													value={editForm.estado || 'ACTIVO'}
													onChange={(e) => setEditForm({ ...editForm, estado: e.target.value })}
												>
													<option value="ACTIVO">Activo</option>
													<option value="INACTIVO">Inactivo</option>
													<option value="BLOQUEADO">Bloqueado</option>
												</select>
											</div>
											<div className="admin-employees__editor-actions">
												<button type="button" className="btn btn-outline-secondary" onClick={handleCancel}>
													<IX s={13} />
													<span>Cancelar</span>
												</button>
												<button type="submit" className="btn btn-success">
													<ICheck s={13} />
													<span>Guardar</span>
												</button>
											</div>
										</form>
									</td>
								</tr>
							) : (
								<tr key={employee.id}>
									<td>
										<div className="admin-employees__person">
											<span className="admin-employees__avatar">{employeeInitials(`${employee.nombres} ${employee.apellidos}`)}</span>
											<strong>{employee.nombres} {employee.apellidos}</strong>
										</div>
									</td>
									<td className="admin-employees__code">{getEmployeeCode(employee, (page - 1) * ROWS_PER_PAGE + index)}</td>
									<td>{employee.email}</td>
									<td>
										<span className={`admin-employees__pill ${roleToneClass[employee.rol] || 'admin-employees__pill--gray'}`}>
											{employee.rol}
										</span>
									</td>
									<td>{employee.telefono || '-'}</td>
									<td>
										<span className={`admin-employees__pill ${employee.estado === 'ACTIVO' ? 'admin-employees__pill--green' : 'admin-employees__pill--red'}`}>
											{employee.estado === 'ACTIVO' ? 'Activo' : 'Inactivo'}
										</span>
									</td>
									<td>{formatDate(employee.creadoEn || new Date().toISOString())}</td>
									<td>
										<div className="admin-employees__actions">
											<button type="button" className="admin-employees__action-btn admin-employees__action-btn--view" title="Ver detalle">
												<IEye s={13} />
											</button>
											<button type="button" className="admin-employees__action-btn admin-employees__action-btn--edit" title="Editar" onClick={() => handleEdit(employee)}>
												<IEdit s={13} />
											</button>
											<button type="button" className="admin-employees__action-btn admin-employees__action-btn--delete" title="Eliminar" onClick={() => handleDelete(employee.id)}>
												<ITrash s={13} />
											</button>
										</div>
									</td>
								</tr>
							)
							)}
						</tbody>
					</table>
				</div>

				<footer className="admin-employees__footer">
					<p>{filteredEmployees.length === 0 ? '0 registros' : `${(page - 1) * ROWS_PER_PAGE + 1}-${Math.min(page * ROWS_PER_PAGE, filteredEmployees.length)} de ${filteredEmployees.length} registros`}</p>
					<div className="admin-employees__pager">
						<button type="button" disabled={page === 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))}>
							<i className="bi bi-chevron-left" aria-hidden="true" />
						</button>
						<span>{page}</span>
						<button type="button" disabled={page === totalPages} onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}>
							<i className="bi bi-chevron-right" aria-hidden="true" />
						</button>
					</div>
				</footer>
			</section>
		</section>
	)
}
