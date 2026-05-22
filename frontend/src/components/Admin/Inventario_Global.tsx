import './Inventario_Global.css'
import { formatCurrency, formatCurrencyWithDecimals, getInventoryAvailable, getLowStockItems, getTotalInventoryUnits, inventoryItems } from './adminData'

function AlertIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
			<line x1="12" y1="9" x2="12" y2="13" />
			<line x1="12" y1="17" x2="12.01" y2="17" />
		</svg>
	)
}

function InventoryIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M20 13V7a2 2 0 0 0-1.11-1.79l-6-3a2 2 0 0 0-1.78 0l-6 3A2 2 0 0 0 4 7v6a2 2 0 0 0 1.11 1.79l6 3a2 2 0 0 0 1.78 0l6-3A2 2 0 0 0 20 13z" />
			<path d="M4.27 6.96L12 11l7.73-4.04" />
			<path d="M12 22V11" />
		</svg>
	)
}

const categoryColorMap: Record<string, string> = {
	Abarrotes: 'admin-inventory__chip--amber',
	Snacks: 'admin-inventory__chip--orange',
	Lácteos: 'admin-inventory__chip--blue',
	Limpieza: 'admin-inventory__chip--green',
	Hogar: 'admin-inventory__chip--purple',
	Conservas: 'admin-inventory__chip--red',
}

const lowStockItems = getLowStockItems()
const totalValue = inventoryItems.reduce((sum, item) => sum + item.unitPrice * item.total, 0)
const totalReserved = inventoryItems.reduce((sum, item) => sum + item.reserved, 0)
const categories = new Set(inventoryItems.map((item) => item.category))

export default function InventarioGlobal() {
	return (
		<section className="admin-inventory">
			<header className="admin-inventory__hero">
				<div>
					<p className="admin-inventory__eyebrow">Control operativo</p>
					<h1>Inventario global</h1>
					<p>
						Cantidad de productos, unidades disponibles y alertas de stock por categoría o por producto.
					</p>
				</div>
				<div className="admin-inventory__hero-card">
					<InventoryIcon />
					<div>
						<strong>{getTotalInventoryUnits()}</strong>
						<span>unidades registradas</span>
					</div>
				</div>
			</header>

			<div className="admin-inventory__summary">
				<article>
					<span>Productos</span>
					<strong>{inventoryItems.length}</strong>
				</article>
				<article>
					<span>Categorías</span>
					<strong>{categories.size}</strong>
				</article>
				<article>
					<span>Reservado</span>
					<strong>{totalReserved}</strong>
				</article>
				<article>
					<span>Valor estimado</span>
					<strong>{formatCurrency(totalValue)}</strong>
				</article>
			</div>

			<div className="admin-inventory__layout">
				<div className="admin-inventory__panel">
					<div className="admin-inventory__panel-header">
						<h2>Listado general</h2>
						<p>Disponible vs. reservado en cada almacén.</p>
					</div>
					<div className="admin-inventory__list">
						{inventoryItems.map((item) => {
							const available = getInventoryAvailable(item)
							const isCritical = item.total <= item.minimum || available <= item.minimum * 0.5

							return (
								<article key={item.id} className={`admin-inventory__item ${isCritical ? 'admin-inventory__item--critical' : ''}`}>
									<div className="admin-inventory__item-top">
										<div>
											<p className={`admin-inventory__chip ${categoryColorMap[item.category] ?? 'admin-inventory__chip--gray'}`}>
												{item.category}
											</p>
											<h3>{item.name}</h3>
											<span>{item.sku}</span>
										</div>
										<div className="admin-inventory__stock-box">
											<strong>{item.total}</strong>
											<span>{item.unit}</span>
										</div>
									</div>
									<div className="admin-inventory__details">
										<div>
											<span>Disponible</span>
											<strong>{available}</strong>
										</div>
										<div>
											<span>Reservado</span>
											<strong>{item.reserved}</strong>
										</div>
										<div>
											<span>Mínimo</span>
											<strong>{item.minimum}</strong>
										</div>
										<div>
											<span>Almacén</span>
											<strong>{item.warehouse}</strong>
										</div>
									</div>
									<div className="admin-inventory__footer">
										<small>Precio unitario {formatCurrencyWithDecimals(item.unitPrice)}</small>
										{isCritical ? <span className="admin-inventory__warning">Stock bajo</span> : <span className="admin-inventory__ok">Stock sano</span>}
									</div>
								</article>
							)
						})}
					</div>
				</div>

				<aside className="admin-inventory__alerts">
					<div className="admin-inventory__panel-header">
						<h2>Alertas de stock</h2>
						<p>Productos con riesgo de agotarse pronto.</p>
					</div>
					<div className="admin-inventory__alert-card">
						<AlertIcon />
						<div>
							<strong>{lowStockItems.length}</strong>
							<span>referencias en alerta</span>
						</div>
					</div>

					<div className="admin-inventory__alert-list">
						{lowStockItems.map((item) => {
							const available = getInventoryAvailable(item)
							return (
								<article key={item.id} className="admin-inventory__alert-item">
									<div>
										<h3>{item.name}</h3>
										<p>
											{item.category} · {item.warehouse}
										</p>
									</div>
									<strong>{available} disponibles</strong>
								</article>
							)
						})}
					</div>
				</aside>
			</div>
		</section>
	)
}
