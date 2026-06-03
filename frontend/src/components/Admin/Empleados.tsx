import { useMemo, useState } from 'react'
import './Empleados.css'
import { employees, formatDate, type EmployeeRecord } from './adminData'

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
	const [employeeList, setEmployeeList] = useState(employees)
	const [query, setQuery] = useState('')

	const filteredEmployees = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase()

		if (!normalizedQuery) {
			return employeeList
		}

		return employeeList.filter((employee) => {
			const searchableText = [
				employee.name,
				employee.position,
				employee.area,
				employee.branch,
				employee.email,
				employee.status,
			].join(' ').toLowerCase()

			return searchableText.includes(normalizedQuery)
		})
	}, [employeeList, query])

	const activeEmployees = employeeList.filter((employee) => employee.status === 'Activo').length
	const reviewedEmployees = employeeList.filter((employee) => employee.status === 'En evaluación').length
	const vacationEmployees = employeeList.filter((employee) => employee.status === 'Vacaciones').length

	const handleDelete = (id: number) => {
		const employee = employeeList.find((item) => item.id === id)
		if (!employee) {
			return
		}

		if (confirm(`¿Eliminar a ${employee.name} de la lista de empleados?`)) {
			setEmployeeList((current) => current.filter((item) => item.id !== id))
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
					<span>En evaluación</span>
					<strong>{reviewedEmployees}</strong>
				</article>
				<article>
					<span>Vacaciones</span>
					<strong>{vacationEmployees}</strong>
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
				<table className="admin-employees__table">
					<thead>
						<tr>
							<th>Empleado</th>
							<th>Área</th>
							<th>Sede</th>
							<th>Turno</th>
							<th>Ingreso</th>
							<th>Estado</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody>
						{filteredEmployees.map((employee) => (
							<tr key={employee.id}>
								<td>
									<div className="admin-employees__person">
										<span className="admin-employees__avatar">{employeeInitials(employee.name)}</span>
										<div>
											<strong>{employee.name}</strong>
											<span>{employee.position}</span>
											<small>{employee.email}</small>
										</div>
									</div>
								</td>
								<td>{employee.area}</td>
								<td>{employee.branch}</td>
								<td>{employee.shift}</td>
								<td>{formatDate(employee.startDate)}</td>
								<td>
									<span className={`admin-employees__status ${statusClassMap[employee.status]}`}>
										{employee.status}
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
			</div>
		</section>
	)
}
