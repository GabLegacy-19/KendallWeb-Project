import { useEffect, useMemo, useState } from 'react'
import './Inventario_Global.css'
import {
	formatCurrency,
	formatCurrencyWithDecimals,
	formatDate,
	getInventoryAvailable,
	type InventoryItem,
	type StockEntryRecord,
	type SupplierReplenishmentRequest,
} from './adminData'
import { InventariosService } from '../../api'
import type { InventarioResponse } from '../../api'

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
	Fertilizantes: 'admin-inventory__chip--amber',
	Fungicidas: 'admin-inventory__chip--orange',
	Herbicidas: 'admin-inventory__chip--blue',
	Insecticidas: 'admin-inventory__chip--green',
	Foliares: 'admin-inventory__chip--purple',
	Semillas: 'admin-inventory__chip--red',
	'Equipos y herramientas': 'admin-inventory__chip--gray',
}

function supplierNameForCategory(category: string) {
	switch (category) {
		case 'Fungicidas':
			return 'Syngenta Perú'
		case 'Herbicidas':
			return 'Bayer'
		case 'Insecticidas':
			return 'Syngenta Perú'
		case 'Foliares':
			return 'Stoller Andina'
		case 'Semillas':
			return 'Semillas Andinas'
		case 'Equipos y herramientas':
			return 'AgroTech Perú'
		default:
			return 'Proveedor general'
	}
}

function nextSequence(length: number) {
	return length + 1
}

export default function InventarioGlobal() {
	const [items, setItems] = useState<InventoryItem[]>([])
	const [replenishmentRequests, setReplenishmentRequests] = useState<SupplierReplenishmentRequest[]>([])
	const [incomingStock, setIncomingStock] = useState<StockEntryRecord[]>([])
	const [selectedProductId, setSelectedProductId] = useState('')
	const [quantity, setQuantity] = useState(0)
	const [receivedFrom, setReceivedFrom] = useState('')
	const [warehouse, setWarehouse] = useState('Huaraz')
	const [notedBy, setNotedBy] = useState('José Luis Paredes')

	const lowStockItems = useMemo(
		() => items.filter((item) => item.total <= item.minimum || getInventoryAvailable(item) <= item.minimum * 0.5),
		[items],
	)
	const totalValue = items.reduce((sum, item) => sum + (item.unitPrice || 0) * item.total, 0)
	const totalReserved = items.reduce((sum, item) => sum + item.reserved, 0)
	const categories = new Set(items.map((item) => item.category))

	const selectedProduct = items.find((item) => item.id === Number(selectedProductId)) ?? items[0]

	useEffect(() => {
		async function loadInventory() {
			try {
				const inventarios = await InventariosService.getInventarios()

				const mapped: InventoryItem[] = inventarios.map((item: InventarioResponse) => ({
					id: item.id,
					name: item.producto || `Inventario ${item.id}`,
					category: item.zona || item.almacen || 'General',
					sku: `INV-${item.id}`,
					warehouse: item.almacen || 'Central',
					total: item.stockActual ?? 0,
					reserved: 0,
					minimum: item.stockMinimo ?? 0,
					unit: 'unid.',
					unitPrice: 0,
				}))

				setItems(mapped)
				setSelectedProductId(String(mapped[0]?.id ?? ''))
			} catch (err) {
				console.error('Error cargando inventario desde API:', err)
			}
		}

		loadInventory()
	}, [])

	async function registerStockEntry(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!selectedProduct || quantity < 1) {
			return
		}

		try {
			await InventariosService.reposicionar(selectedProduct.id, quantity, 'Ingreso desde admin', `Ingreso por ${notedBy}`)
			const updatedStock = selectedProduct.total + quantity
			const nextEntry: StockEntryRecord = {
					id: nextSequence(incomingStock.length),
					productName: selectedProduct.name,
					sku: selectedProduct.sku,
					quantity,
					receivedFrom: receivedFrom.trim() || supplierNameForCategory(selectedProduct.category),
					receivedAt: new Date().toISOString().slice(0, 10),
					warehouse,
					updatedStock,
					notedBy,
				}

				setItems((current) =>
					current.map((item) =>
						item.id === selectedProduct.id
							? {
									...item,
									total: updatedStock,
								}
							: item,
					),
				)
				setIncomingStock((current) => [nextEntry, ...current])
				setQuantity(0)
				setReceivedFrom('')
			} catch (err) {
				console.error('Error registrando ingreso:', err)
				alert('Error registrando ingreso: ' + (err instanceof Error ? err.message : 'error'))
			}
		}

	function requestReplenishment(item: InventoryItem) {
		setReplenishmentRequests((current) => {
			if (current.some((request) => request.productName === item.name && request.status !== 'Recibido')) {
				return current
			}

			const nextRequest: SupplierReplenishmentRequest = {
				id: nextSequence(current.length),
				productName: item.name,
				category: item.category,
				supplier: supplierNameForCategory(item.category),
				requestedQty: Math.max(item.minimum * 2 - item.total, item.minimum),
				currentStock: item.total,
				minimumStock: item.minimum,
				requestedAt: new Date().toISOString().slice(0, 10),
				status: 'Pendiente',
				notes: 'Solicitud automática generada desde el stock crítico del almacén.',
			}

			return [nextRequest, ...current]
		})
	}

	return (
		<section className="admin-inventory">
			<header className="admin-inventory__hero">
				<div>
					<p className="admin-inventory__eyebrow">Control operativo</p>
					<h1>Inventario global agrícola</h1>
					<p>
						Stock de fertilizantes, agroquímicos, semillas y equipos con alertas, ingreso de mercancía y
						reabastecimiento al proveedor.
					</p>
				</div>
				<div className="admin-inventory__hero-card">
					<InventoryIcon />
					<div>
						<strong>{items.reduce((s, it) => s + (it.total || 0), 0)}</strong>
						<span>unidades registradas</span>
					</div>
				</div>
			</header>

			<div className="admin-inventory__summary">
				<article>
					<span>Productos</span>
					<strong>{items.length}</strong>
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
						<p>Disponible vs. reservado en cada almacén agrícola.</p>
					</div>
					<div className="admin-inventory__list">
						{items.map((item) => {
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
										{isCritical ? (
											<button type="button" className="admin-inventory__link-button" onClick={() => requestReplenishment(item)}>
												Solicitar reabastecimiento
											</button>
										) : (
											<span className="admin-inventory__ok">Stock sano</span>
										)}
									</div>
								</article>
							)
						})}
					</div>
				</div>

				<aside className="admin-inventory__alerts">
					<div className="admin-inventory__panel-header">
						<h2>Alertas y proveedor</h2>
						<p>Productos con riesgo de agotarse y solicitudes pendientes al proveedor.</p>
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

					<div className="admin-inventory__subpanel">
						<div className="admin-inventory__panel-header">
							<h2>Reabastecimiento al proveedor</h2>
							<p>Solicitudes generadas para reposición de stock crítico.</p>
						</div>
						<div className="admin-inventory__supplier-list">
							{replenishmentRequests.map((request) => (
								<article key={request.id} className="admin-inventory__supplier-item">
									<div>
										<h3>{request.productName}</h3>
										<p>{request.supplier}</p>
									</div>
									<strong>{request.requestedQty} {items.find((item) => item.name === request.productName)?.unit ?? 'unid.'}</strong>
									<span className={`admin-inventory__chip admin-inventory__chip--${request.status === 'Pendiente' ? 'amber' : request.status === 'Enviado' ? 'blue' : request.status === 'Confirmado' ? 'purple' : 'green'}`}>
										{request.status}
									</span>
								</article>
							))}
						</div>
					</div>

					<div className="admin-inventory__subpanel">
						<div className="admin-inventory__panel-header">
							<h2>Registrar ingreso</h2>
							<p>Actualiza stock cuando llegue mercancía al almacén.</p>
						</div>
						<form className="admin-inventory__form" onSubmit={registerStockEntry}>
							<label>
								Producto
								<select value={selectedProductId} onChange={(event) => setSelectedProductId(event.target.value)}>
									{items.map((item) => (
										<option key={item.id} value={item.id}>{item.name}</option>
									))}
								</select>
							</label>
							<label>
								Cantidad recibida
								<input type="number" min="1" value={quantity || ''} onChange={(event) => setQuantity(Number(event.target.value))} />
							</label>
							<label>
								Proveedor
								<input value={receivedFrom} onChange={(event) => setReceivedFrom(event.target.value)} placeholder="Se autocompleta si lo dejas vacío" />
							</label>
							<label>
								Almacén
								<input value={warehouse} onChange={(event) => setWarehouse(event.target.value)} />
							</label>
							<label>
								Responsable
								<input value={notedBy} onChange={(event) => setNotedBy(event.target.value)} />
							</label>
							<div className="admin-inventory__form-footer">
								<button type="submit">Registrar ingreso y actualizar stock</button>
							</div>
						</form>
						<div className="admin-inventory__entry-list">
							{incomingStock.map((entry) => (
								<article key={entry.id} className="admin-inventory__entry-item">
									<div>
										<h3>{entry.productName}</h3>
										<p>{entry.sku} · {entry.receivedFrom}</p>
									</div>
									<strong>+{entry.quantity}</strong>
									<span>{formatDate(entry.receivedAt)} · Stock {entry.updatedStock}</span>
								</article>
							))}
						</div>
					</div>
				</aside>
			</div>
		</section>
	)
}
