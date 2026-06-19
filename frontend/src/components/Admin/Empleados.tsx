import { useEffect, useMemo, useState } from 'react'
import './Empleados.css'
import { formatDate } from './adminData'
import { UsuariosService } from '../../api'
import { AdministracionService } from '../../api/administracion'
import type { Usuario, CrearUsuarioPayload } from '../../api'
import type { Role, Zona } from '../../api/administracion'

function EmployeeIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
			<circle cx="12" cy="7" r="4" />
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

function SearchIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<circle cx="11" cy="11" r="7" />
			<path d="M21 21l-4.3-4.3" />
		</svg>
	)
}

const employeeInitials = (name: string) =>
	name
		.split(' ')
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase()

export default function Empleados() {
	const [employeeList, setEmployeeList] = useState<Usuario[]>([])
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

		if (!normalizedQuery) {
			return employeeList
		}

		return employeeList.filter((employee) => {
			const searchableText = [
				employee.nombres,
				employee.apellidos,
				employee.email,
				employee.estado,
				employee.rol,
			].join(' ').toLowerCase()

			return searchableText.includes(normalizedQuery)
		})
	}, [employeeList, query])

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
			<header className="admin-employees__hero">
				<div>
					<p className="admin-employees__eyebrow">Gestión de personal</p>
					<h1>Empleados y Administradores</h1>
					<p>
						Lista completa de personal con control de estado, roles y opciones de modificación.
					</p>
				</div>
				<div className="admin-employees__hero-card">
					<EmployeeIcon />
					<div>
						<strong>{employeeList.length}</strong>
						<span>personal total</span>
					</div>
				</div>
			</header>

			<div className="admin-employees__summary">
				<article>
					<span>Empleados</span>
					<strong>{empleadoCount}</strong>
				</article>
				<article>
					<span>Administradores</span>
					<strong>{adminCount}</strong>
				</article>
				<article>
					<span>Activos</span>
					<strong>{activeEmployees}</strong>
				</article>
				<article>
					<span>Inactivos</span>
					<strong>{inactiveEmployees}</strong>
				</article>
			</div>

			<label className="admin-employees__search">
				<SearchIcon />
				<input
					type="search"
					placeholder="Buscar por nombre, email o rol"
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
						backgroundColor: '#10b981',
						color: 'white',
						border: 'none',
						borderRadius: '6px',
						cursor: 'pointer',
						fontWeight: '600',
						fontSize: '0.95rem',
					}}
				>
					+ Crear nuevo usuario
				</button>
			</div>

			{showCreateForm && (
				<div style={{
					background: '#f0fdf4',
					padding: '20px',
					borderRadius: '8px',
					marginBottom: '20px',
					border: '1px solid #86efac',
				}}>
					<h3 style={{ marginBottom: '15px' }}>Crear nuevo usuario</h3>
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
								style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
							>
								<option value="EMPLEADO">Empleado</option>
								<option value="ADMIN">Administrador</option>
							</select>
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
						</div>
						<div style={{ display: 'flex', gap: '10px' }}>
							<button
								type="submit"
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

			<table className="admin-employees__table">
				<thead>
					<tr>
						<th>Persona</th>
						<th>Email</th>
						<th>Rol</th>
						<th>Teléfono</th>
						<th>Estado</th>
						<th>Registrado</th>
						<th>Acciones</th>
					</tr>
				</thead>
				<tbody>
					{filteredEmployees.map((employee) =>
						editingId === employee.id && editForm ? (
							<tr key={employee.id} style={{ background: '#fffbf0' }}>
								<td colSpan={7} style={{ padding: '15px' }}>
									<div>
										<h3 style={{ marginBottom: '10px' }}>Editar {employee.rol === 'ADMIN' ? 'administrador' : 'empleado'}</h3>
										<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '10px' }}>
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
												value={editForm.rol || 'EMPLEADO'}
												onChange={(e) => {
												const sel = roles.find((r) => r.nombre === e.target.value)
												setEditForm({ ...editForm, rol: e.target.value, rolId: sel?.id })
											}}
												style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
											>
												<option value="EMPLEADO">Empleado</option>
												<option value="ADMIN">Administrador</option>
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
								</td>
							</tr>
						) : (
							<tr key={employee.id}>
								<td>
									<div className="admin-employees__person">
										<span className="admin-employees__avatar">{employeeInitials(`${employee.nombres} ${employee.apellidos}`)}</span>
										<div>
											<strong>{employee.nombres} {employee.apellidos}</strong>
											<span>ID: {employee.id}</span>
										</div>
									</div>
								</td>
								<td>{employee.email}</td>
								<td>
									<span style={{
										padding: '4px 8px',
										borderRadius: '4px',
										fontSize: '0.85rem',
										fontWeight: '600',
										background: employee.rol === 'ADMIN' ? '#dbeafe' : '#fce7f3',
										color: employee.rol === 'ADMIN' ? '#0c4a6e' : '#831843',
									}}>
										{employee.rol}
									</span>
								</td>
								<td>{employee.telefono || '-'}</td>
								<td>
									<span style={{
										padding: '4px 8px',
										borderRadius: '4px',
										fontSize: '0.85rem',
										fontWeight: '600',
										background: employee.estado === 'ACTIVO' ? '#dcfce7' : employee.estado === 'INACTIVO' ? '#fecaca' : '#fee2e2',
										color: employee.estado === 'ACTIVO' ? '#16a34a' : employee.estado === 'INACTIVO' ? '#dc2626' : '#991b1b',
									}}>
										{employee.estado}
									</span>
								</td>
								<td>{formatDate(employee.creadoEn || new Date().toISOString())}</td>
								<td>
									<div style={{ display: 'flex', gap: '6px' }}>
										<button
											type="button"
											onClick={() => handleEdit(employee)}
											style={{
												padding: '4px 8px',
												backgroundColor: '#3b82f6',
												color: 'white',
												border: 'none',
												borderRadius: '4px',
												cursor: 'pointer',
												fontSize: '0.8em',
												display: 'flex',
												alignItems: 'center',
												gap: '3px',
											}}
										>
											<EditIcon /> Editar
										</button>
										<button
											type="button"
											onClick={() => handleDelete(employee.id)}
											style={{
												padding: '4px 8px',
												backgroundColor: '#ef4444',
												color: 'white',
												border: 'none',
												borderRadius: '4px',
												cursor: 'pointer',
												fontSize: '0.8em',
												display: 'flex',
												alignItems: 'center',
												gap: '3px',
											}}
										>
											<TrashIcon /> Eliminar
										</button>
									</div>
								</td>
							</tr>
						)
					)}
				</tbody>
			</table>
		</section>
	)
}
