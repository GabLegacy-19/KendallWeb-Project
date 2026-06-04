import { useState } from 'react'
import './Usuarios.css'
import { adminAccounts, clientBenefits, formatCurrency, formatDate, getTopClients, type AdminAccount } from './adminData'

function CrownIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M5 16l-2-9 5 4 4-6 4 6 5-4-2 9H5z" />
			<path d="M5 16h14" />
		</svg>
	)
}

const topClients = getTopClients()
const wholesaleClients = clientBenefits.filter((client) => client.type === 'Mayorista').length
const retailClients = clientBenefits.filter((client) => client.type === 'Menorista').length
const mixedClients = clientBenefits.filter((client) => client.type === 'Mixto').length
const averageDiscount = Math.round(clientBenefits.reduce((sum, client) => sum + client.discount, 0) / clientBenefits.length)

const tierClassMap = {
	Bronce: 'admin-clients__tier--bronze',
	Plata: 'admin-clients__tier--silver',
	Oro: 'admin-clients__tier--gold',
	Platino: 'admin-clients__tier--platinum',
} as const

export default function Usuarios() {
	const [admins, setAdmins] = useState(adminAccounts)
	const [adminName, setAdminName] = useState('')
	const [adminRole, setAdminRole] = useState('Administrador de operaciones')
	const [adminBranch, setAdminBranch] = useState('Huaraz')
	const [adminEmail, setAdminEmail] = useState('')
	const [adminPhone, setAdminPhone] = useState('')
	const [adminPermissions, setAdminPermissions] = useState('Ventas,Inventario')

	const activeAdmins = admins.filter((admin) => admin.status === 'Activo').length

	function handleAddAdmin(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()

		if (!adminName.trim() || !adminEmail.trim()) {
			return
		}

		const nextAdmin: AdminAccount = {
			id: admins.length + 1,
			name: adminName.trim(),
			role: adminRole.trim(),
			branch: adminBranch.trim(),
			email: adminEmail.trim(),
			phone: adminPhone.trim() || 'No registrado',
			permissions: adminPermissions.split(',').map((permission) => permission.trim()).filter(Boolean),
			status: 'Activo',
			lastAccess: new Date().toISOString().slice(0, 16).replace('T', ' '),
		}

		setAdmins((current) => [nextAdmin, ...current])
		setAdminName('')
		setAdminEmail('')
		setAdminPhone('')
	}

	return (
		<section className="admin-clients">
			<header className="admin-clients__hero">
				<div>
					<p className="admin-clients__eyebrow">Gestión de usuarios</p>
					<h1>Clientes y administradores</h1>
					<p>
						Clientes con beneficios escalonados y administradores internos para operar ventas, inventario y reportes.
					</p>
				</div>
				<div className="admin-clients__hero-card">
					<CrownIcon />
					<div>
						<strong>{topClients[0]?.name ?? 'Sin clientes'}</strong>
						<span>cliente más valioso</span>
					</div>
				</div>
			</header>

			<div className="admin-clients__summary">
				<article>
					<span>Mayoristas</span>
					<strong>{wholesaleClients}</strong>
				</article>
				<article>
					<span>Menoristas</span>
					<strong>{retailClients}</strong>
				</article>
				<article>
					<span>Mixtos</span>
					<strong>{mixedClients}</strong>
				</article>
				<article>
					<span>Descuento promedio</span>
					<strong>{averageDiscount}%</strong>
				</article>
				<article>
					<span>Administradores activos</span>
					<strong>{activeAdmins}</strong>
				</article>
			</div>

			<div className="admin-clients__layout">
				<div className="admin-clients__panel">
					<div className="admin-clients__panel-header">
						<h2>Ranking de compras</h2>
						<p>Los clientes con más compras reciben mayores descuentos en la plataforma.</p>
					</div>
					<div className="admin-clients__list">
						{topClients.map((client, index) => (
							<article key={client.id} className="admin-clients__card">
								<div className="admin-clients__card-top">
									<div>
										<p className="admin-clients__rank">#{index + 1}</p>
										<h2>{client.name}</h2>
										<span>
											{client.type} · {client.branch} · {client.favoriteCategory}
										</span>
									</div>
									<div className={`admin-clients__tier ${tierClassMap[client.tier]}`}>
										{client.tier}
									</div>
								</div>

								<div className="admin-clients__metrics">
									<div>
										<span>Compras</span>
										<strong>{client.purchases}</strong>
									</div>
									<div>
										<span>Compra anual</span>
										<strong>{formatCurrency(client.annualSpend)}</strong>
									</div>
									<div>
										<span>Descuento</span>
										<strong>{client.discount}%</strong>
									</div>
									<div>
										<span>Última compra</span>
										<strong>{formatDate(client.lastPurchase)}</strong>
									</div>
								</div>
							</article>
						))}
					</div>
				</div>

				<aside className="admin-clients__panel admin-clients__panel--side">
					<div className="admin-clients__panel-header">
						<h2>Administradores internos</h2>
						<p>Agrega nuevos usuarios con permisos para operar el sistema.</p>
					</div>

					<form className="admin-clients__admin-form" onSubmit={handleAddAdmin}>
						<label>
							Nombre completo
							<input value={adminName} onChange={(event) => setAdminName(event.target.value)} placeholder="Nombre del administrador" />
						</label>
						<label>
							Rol
							<input value={adminRole} onChange={(event) => setAdminRole(event.target.value)} placeholder="Administrador de inventario" />
						</label>
						<label>
							Sede
							<input value={adminBranch} onChange={(event) => setAdminBranch(event.target.value)} />
						</label>
						<label>
							Correo
							<input value={adminEmail} onChange={(event) => setAdminEmail(event.target.value)} placeholder="admin@kendallweb.pe" />
						</label>
						<label>
							Teléfono
							<input value={adminPhone} onChange={(event) => setAdminPhone(event.target.value)} placeholder="987 000 000" />
						</label>
						<label>
							Permisos separados por coma
							<input value={adminPermissions} onChange={(event) => setAdminPermissions(event.target.value)} />
						</label>
						<div className="admin-clients__form-actions">
							<button type="submit">Agregar admin</button>
						</div>
					</form>

					<div className="admin-clients__admin-list">
						{admins.map((admin) => (
							<article key={admin.id} className="admin-clients__admin-card">
								<div className="admin-clients__admin-card-top">
									<div>
										<h3>{admin.name}</h3>
										<p>{admin.role}</p>
									</div>
									<span className="admin-clients__admin-status">{admin.status}</span>
								</div>
								<div className="admin-clients__admin-meta">
									<span>{admin.branch}</span>
									<span>{admin.email}</span>
									<span>{admin.phone}</span>
									<span>{admin.permissions.join(' · ')}</span>
								</div>
								<small>Último acceso: {admin.lastAccess}</small>
							</article>
						))}
					</div>
				</aside>
			</div>
		</section>
	)
}
