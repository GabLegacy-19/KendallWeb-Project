import './Usuarios.css'
import { clientBenefits, formatCurrency, formatDate, getTopClients } from './adminData'

function PercentIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<line x1="19" y1="5" x2="5" y2="19" />
			<circle cx="6.5" cy="6.5" r="2.5" />
			<circle cx="17.5" cy="17.5" r="2.5" />
		</svg>
	)
}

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
const totalRevenue = clientBenefits.reduce((sum, client) => sum + client.annualSpend, 0)
const averageDiscount = Math.round(clientBenefits.reduce((sum, client) => sum + client.discount, 0) / clientBenefits.length)

const tierClassMap = {
	Bronce: 'admin-clients__tier--bronze',
	Plata: 'admin-clients__tier--silver',
	Oro: 'admin-clients__tier--gold',
	Platino: 'admin-clients__tier--platinum',
} as const

export default function Usuarios() {
	return (
		<section className="admin-clients">
			<header className="admin-clients__hero">
				<div>
					<p className="admin-clients__eyebrow">Programa de beneficios</p>
					<h1>Clientes beneficios</h1>
					<p>
						Clientes que más compran, con descuentos escalonados para compras al por mayor y menor.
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
						<h2>Beneficios activos</h2>
						<p>Reglas de descuento por volumen y tipo de compra.</p>
					</div>

					<div className="admin-clients__benefit-card">
						<PercentIcon />
						<div>
							<strong>{averageDiscount}%</strong>
							<span>descuento medio aplicado</span>
						</div>
					</div>

					<ul className="admin-clients__benefit-list">
						<li>
							<span>Mayoristas</span>
							<strong>10% a 14%</strong>
						</li>
						<li>
							<span>Mixtos</span>
							<strong>8% a 10%</strong>
						</li>
						<li>
							<span>Menoristas</span>
							<strong>5% a 8%</strong>
						</li>
					</ul>

					<div className="admin-clients__revenue">
						<span>Facturación de clientes registrados</span>
						<strong>{formatCurrency(totalRevenue)}</strong>
					</div>
				</aside>
			</div>
		</section>
	)
}
