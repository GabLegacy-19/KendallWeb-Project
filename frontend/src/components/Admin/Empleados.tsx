import { useEffect, useMemo, useState } from 'react'
import './Empleados.css'
import { formatDate, type EmployeeRecord } from './adminData'
import { UsuariosService } from '../../api'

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

const statusClassMap: Record<EmployeeRecord['status'], string> = {
	Activo: 'admin-employees__status--active',
	'En evaluación': 'admin-employees__status--review',
	Vacaciones: 'admin-employees__status--leave',
}

export default function Empleados() {
	const [employeeList, setEmployeeList] = useState<any[]>([])
	const [query, setQuery] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		async function loadEmployees() {
			try {
				const empleados = await UsuariosService.getUsuariosPorRol('EMPLEADO')
				setEmployeeList(empleados || [])
				setError(null)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Error cargando empleados')
				console.error('Error loading employees:', err)
			} finally {
				setLoading(false)
			}
		}

		loadEmployees()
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
			].join(' ').toLowerCase()

			return searchableText.includes(normalizedQuery)
		})
	}, [employeeList, query])

	const activeEmployees = employeeList.filter((employee) => employee.estado === 'ACTIVO').length
	const inactiveEmployees = employeeList.filter((employee) => employee.estado !== 'ACTIVO').length

	const handleDelete = async (id: number) => {
		const employee = employeeList.find((item) => item.id === id)
		if (!employee) {
			return
		}

		if (confirm(`¿Eliminar a ${employee.nombres} de la lista de empleados?`)) {
			try {
				await UsuariosService.eliminarUsuario(id)
				setEmployeeList((current) => current.filter((item) => item.id !== id))
			} catch (err) {
				alert('Error al eliminar empleado: ' + (err instanceof Error ? err.message : 'Error desconocido'))
			}
		}
	}

	return (
		<section className="admin-employees">
			<header className="admin-employees__hero">
				<div>
					<p className="admin-employees__eyebrow">Gestión interna</p>
					<h1>Empleados registrados</h1>
					<p>
						Lista completa de personal con control de estado y la opción de eliminar registros no activos.
					</p>
				</div>
				<div className="admin-employees__hero-card">
					<EmployeeIcon />
					<div>
						<strong>{employeeList.length}</strong>
						<span>empleados en total</span>
					</div>
				</div>
			</header>

			<div className="admin-employees__summary">
				<article>
					<span>Activos</span>
					<strong>{activeEmployees}</strong>
				</article>
				<article>
					<span>Inactivos</span>
					<strong>{inactiveEmployees}</strong>
				</article>
				<article>
					<span>Total</span>
					<strong>{employeeList.length}</strong>
				</article>
			</div>

			<label className="admin-employees__search">
				<SearchIcon />
				<input
					type="search"
					placeholder="Buscar por nombre, sede, cargo o correo"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
				/>
			</label>

			<div className="admin-employees__table-wrap">
				{loading ? (
					<p style={{ textAlign: 'center', padding: '20px' }}>Cargando empleados...</p>
				) : error ? (
					<p style={{ textAlign: 'center', padding: '20px', color: 'red' }}>Error: {error}</p>
				) : filteredEmployees.length === 0 ? (
					<p style={{ textAlign: 'center', padding: '20px' }}>No hay empleados registrados</p>
				) : (
					<table className="admin-employees__table">
						<thead>
							<tr>
								<th>Empleado</th>
								<th>Email</th>
								<th>Teléfono</th>
								<th>Registrado</th>
								<th>Estado</th>
								<th>Acciones</th>
							</tr>
						</thead>
						<tbody>
							{filteredEmployees.map((employee) => (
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
									<td>{employee.telefono || '-'}</td>
									<td>{formatDate(employee.createdAt || new Date().toISOString())}</td>
									<td>
										<span style={{
											padding: '4px 8px',
											borderRadius: '4px',
											fontSize: '0.85rem',
											fontWeight: '600',
											background: employee.estado === 'ACTIVO' ? '#dcfce7' : '#fecaca',
											color: employee.estado === 'ACTIVO' ? '#16a34a' : '#dc2626',
										}}>
											{employee.estado}
										</span>
									</td>
									<td>
										<button
											type="button"
											className="admin-employees__delete"
											onClick={() => handleDelete(employee.id)}
										>
											<TrashIcon />
											Eliminar
										</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</section>
	)
}
