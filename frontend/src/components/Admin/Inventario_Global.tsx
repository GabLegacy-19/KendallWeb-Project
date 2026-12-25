import { useEffect, useMemo, useState } from 'react'
import './Inventario_Global.css'
import {
	formatCurrency,
	formatCurrencyWithDecimals,
	getInventoryAvailable,
	type InventoryItem,
	type StockEntryRecord,
	type SupplierReplenishmentRequest,
} from './adminData'
import { InventariosService } from '../../api'
import type { InventarioResponse } from '../../api'
import { IAlert, IBox, ICheck, IEdit, ISearch, IX } from './figmaIcons'

const ROWS_PER_PAGE = 6

const categoryColorMap: Record<string, string> = {
	Fertilizantes: 'admin-inventory__chip--amber',
	Fungicidas: 'admin-inventory__chip--orange',
	Herbicidas: 'admin-inventory__chip--blue',
	Insecticidas: 'admin-inventory__chip--green',
	Foliares: 'admin-inventory__chip--purple',
	Semillas: 'admin-inventory__chip--red',
	'Equipos y herramientas': 'admin-inventory__chip--gray',
}

type StockState = 'critico' | 'bajo' | 'normal'

type InventoryEditForm = {
	minimum: number
	entryQty: number
}

function getUnitPriceFromInventoryResponse(item: InventarioResponse) {
	const maybeWithPrice = item as InventarioResponse & {
		precioUnitario?: number
		precio?: number
		productoPrecio?: number
	}

	return Number(maybeWithPrice.precioUnitario ?? maybeWithPrice.precio ?? maybeWithPrice.productoPrecio ?? 0)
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

function getInventoryCode(item: InventoryItem, index: number) {
	if (item.id > 0 && item.id < 9999) {
		return `PRD-${String(item.id).padStart(3, '0')}`
	}

	return `PRD-${String(index + 1).padStart(3, '0')}`
}

function getStockState(item: InventoryItem): StockState {
	const available = getInventoryAvailable(item)
	if (available <= 0 || available <= item.minimum * 0.5) {
		return 'critico'
	}
	if (available <= item.minimum) {
		return 'bajo'
	}
	return 'normal'
}

function getStockProgress(item: InventoryItem) {
	const available = getInventoryAvailable(item)
	const min = Math.max(item.minimum, 1)
	return Math.min(100, Math.round((available / (min * 3)) * 100))
}

export default function InventarioGlobal() {
	const [items, setItems] = useState<InventoryItem[]>([])
	const [replenishmentRequests, setReplenishmentRequests] = useState<SupplierReplenishmentRequest[]>([])
	const [incomingStock, setIncomingStock] = useState<StockEntryRecord[]>([])
	const [query, setQuery] = useState('')
	const [categoryFilter, setCategoryFilter] = useState('Todas')
	const [warehouseFilter, setWarehouseFilter] = useState('Todos')
	const [stockFilter, setStockFilter] = useState<'Todos' | 'Crítico' | 'Bajo' | 'Normal'>('Todos')
	const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards')
	const [page, setPage] = useState(1)
	const [editingId, setEditingId] = useState<number | null>(null)
	const [editForm, setEditForm] = useState<InventoryEditForm | null>(null)

	const lowStockItems = useMemo(
		() => items.filter((item) => item.total <= item.minimum || getInventoryAvailable(item) <= item.minimum * 0.5),
		[items],
	)
	const totalValue = items.reduce((sum, item) => sum + (item.unitPrice || 0) * item.total, 0)
	const totalReserved = items.reduce((sum, item) => sum + item.reserved, 0)
	const categories = Array.from(new Set(items.map((item) => item.category))).sort()
	const warehouses = Array.from(new Set(items.map((item) => item.warehouse))).sort()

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
					unitPrice: getUnitPriceFromInventoryResponse(item),
				}))

				setItems(mapped)
			} catch (err) {
				console.error('Error cargando inventario desde API:', err)
			}
		}

		loadInventory()
	}, [])

	const filteredItems = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase()

		return items.filter((item) => {
			const state = getStockState(item)
			const stateLabel = state === 'critico' ? 'Crítico' : state === 'bajo' ? 'Bajo' : 'Normal'
			const matchesQuery = !normalizedQuery || [item.name, item.sku, item.category, item.warehouse].join(' ').toLowerCase().includes(normalizedQuery)
			const matchesCategory = categoryFilter === 'Todas' || item.category === categoryFilter
			const matchesWarehouse = warehouseFilter === 'Todos' || item.warehouse === warehouseFilter
			const matchesStock = stockFilter === 'Todos' || stateLabel === stockFilter
			return matchesQuery && matchesCategory && matchesWarehouse && matchesStock
		})
	}, [items, query, categoryFilter, warehouseFilter, stockFilter])

	const totalPages = Math.max(1, Math.ceil(filteredItems.length / ROWS_PER_PAGE))

	const paginatedItems = useMemo(() => {
		const start = (page - 1) * ROWS_PER_PAGE
		return filteredItems.slice(start, start + ROWS_PER_PAGE)
	}, [filteredItems, page])

	useEffect(() => {
		setPage(1)
	}, [query, categoryFilter, warehouseFilter, stockFilter])

	useEffect(() => {
		if (page > totalPages) {
			setPage(totalPages)
		}
	}, [page, totalPages])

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
				notes: 'Solicitud automática generada desde panel de inventario.',
			}

			return [nextRequest, ...current]
		})
	}

	function handleStartEdit(item: InventoryItem) {
		setEditingId(item.id)
		setEditForm({
			minimum: item.minimum,
			entryQty: 0,
		})
	}

	function handleCancelEdit() {
		setEditingId(null)
		setEditForm(null)
	}

	async function handleSaveEdit() {
		if (!editingId || !editForm) {
			return
		}

		const selectedProduct = items.find((item) => item.id === editingId)
		if (!selectedProduct) {
			return
		}

		const ingresoCantidad = Math.max(0, Number(editForm.entryQty) || 0)
		let updatedTotal = selectedProduct.total

		if (ingresoCantidad > 0) {
			try {
				await InventariosService.reposicionar(
					selectedProduct.id,
					ingresoCantidad,
					'Ingreso desde tarjeta de inventario',
					`Ingreso ${new Date().toISOString().slice(0, 10)}`,
				)

				updatedTotal = selectedProduct.total + ingresoCantidad

				const nextEntry: StockEntryRecord = {
					id: nextSequence(incomingStock.length),
					productName: selectedProduct.name,
					sku: selectedProduct.sku,
					quantity: ingresoCantidad,
					receivedFrom: supplierNameForCategory(selectedProduct.category),
					receivedAt: new Date().toISOString().slice(0, 10),
					warehouse: selectedProduct.warehouse,
					updatedStock: updatedTotal,
					notedBy: 'Panel Admin',
				}

				setIncomingStock((current) => [nextEntry, ...current])
			} catch (err) {
				console.error('Error registrando ingreso:', err)
				alert('Error registrando ingreso: ' + (err instanceof Error ? err.message : 'error'))
				return
			}
		}

		setItems((current) =>
			current.map((item) =>
				item.id === editingId
					? {
							...item,
							minimum: Math.max(0, Number(editForm.minimum) || 0),
							total: updatedTotal,
						}
					: item,
			),
		)
		handleCancelEdit()
	}

	return (
		<section className="admin-inventory">
			<div className="admin-inventory__kpis">
				<article className="admin-inventory__kpi admin-inventory__kpi--green">
					<div className="admin-inventory__kpi-icon">
						<IBox s={18} />
					</div>
					<div>
						<span>PRODUCTOS</span>
						<strong>{items.length}</strong>
					</div>
				</article>
				<article className="admin-inventory__kpi admin-inventory__kpi--blue">
					<div className="admin-inventory__kpi-icon">
						<i className="bi bi-tags" aria-hidden="true" />
					</div>
					<div>
						<span>CATEGORÍAS</span>
						<strong>{categories.length}</strong>
					</div>
				</article>
				<article className="admin-inventory__kpi admin-inventory__kpi--amber">
					<div className="admin-inventory__kpi-icon">
						<i className="bi bi-lock" aria-hidden="true" />
					</div>
					<div>
						<span>RESERVADO</span>
						<strong>{totalReserved}</strong>
					</div>
				</article>
				<article className="admin-inventory__kpi admin-inventory__kpi--purple">
					<div className="admin-inventory__kpi-icon">
						<i className="bi bi-wallet2" aria-hidden="true" />
					</div>
					<div>
						<span>VALOR ESTIMADO</span>
						<strong>{formatCurrency(totalValue)}</strong>
					</div>
				</article>
			</div>

			<section className="admin-inventory__panel">
				<div className="admin-inventory__panel-header">
					<div className="admin-inventory__title-wrap">
						<span className="admin-inventory__dot" aria-hidden="true" />
						<IBox s={17} />
						<h3>Inventario global</h3>
					</div>
					<div className="admin-inventory__view-switch">
						<button
							type="button"
							className={viewMode === 'cards' ? 'is-active' : ''}
							onClick={() => setViewMode('cards')}
							title="Vista tarjetas"
						>
							<i className="bi bi-grid-3x3-gap" aria-hidden="true" />
						</button>
						<button
							type="button"
							className={viewMode === 'table' ? 'is-active' : ''}
							onClick={() => setViewMode('table')}
							title="Vista tabla"
						>
							<i className="bi bi-list-ul" aria-hidden="true" />
						</button>
					</div>
				</div>

				<div className="admin-inventory__filters">
					<label className="admin-inventory__search">
						<ISearch s={16} />
						<input
							type="search"
							placeholder="Buscar..."
							value={query}
							onChange={(event) => setQuery(event.target.value)}
						/>
					</label>
					<select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
						<option value="Todas">Todas</option>
						{categories.map((category) => (
							<option key={category} value={category}>{category}</option>
						))}
					</select>
					<select value={warehouseFilter} onChange={(event) => setWarehouseFilter(event.target.value)}>
						<option value="Todos">Todos</option>
						{warehouses.map((warehouseName) => (
							<option key={warehouseName} value={warehouseName}>{warehouseName}</option>
						))}
					</select>
					<select value={stockFilter} onChange={(event) => setStockFilter(event.target.value as 'Todos' | 'Crítico' | 'Bajo' | 'Normal')}>
						<option value="Todos">Todos</option>
						<option value="Crítico">Crítico</option>
						<option value="Bajo">Bajo</option>
						<option value="Normal">Normal</option>
					</select>
				</div>

				{viewMode === 'cards' ? (
					<div className="admin-inventory__cards">
						{paginatedItems.map((item, index) => {
							const state = getStockState(item)
							const progress = getStockProgress(item)
							const code = getInventoryCode(item, (page - 1) * ROWS_PER_PAGE + index)

							if (editingId === item.id && editForm) {
								return (
									<article key={item.id} className="admin-inventory__card admin-inventory__card--editing">
										<h4>Registrar ingreso</h4>
										<p>Precio unitario: {formatCurrencyWithDecimals(item.unitPrice)}</p>
										<div className="admin-inventory__edit-grid">
											<label>
												Stock mínimo
												<input
													type="number"
													min="0"
													value={editForm.minimum}
													onChange={(event) => setEditForm((prev) => (prev ? { ...prev, minimum: Number(event.target.value) } : prev))}
												/>
											</label>
											<label>
												Cantidad a ingresar
												<input
													type="number"
													min="0"
													value={editForm.entryQty}
													onChange={(event) => setEditForm((prev) => (prev ? { ...prev, entryQty: Number(event.target.value) } : prev))}
												/>
											</label>
										</div>
										<div className="admin-inventory__card-actions">
											<button type="button" className="btn btn-outline-secondary" onClick={handleCancelEdit}>
												<IX s={13} />
												<span>Cancelar</span>
											</button>
											<button type="button" className="btn btn-success" onClick={() => void handleSaveEdit()}>
												<ICheck s={13} />
												<span>Guardar</span>
											</button>
										</div>
									</article>
								)
							}

							return (
								<article key={item.id} className="admin-inventory__card">
									<div className="admin-inventory__card-top">
										<div>
											<h4>{item.name}</h4>
											<p>{code} · {item.warehouse}</p>
										</div>
										<span className={`admin-inventory__chip ${categoryColorMap[item.category] ?? 'admin-inventory__chip--gray'}`}>{item.category}</span>
									</div>
									<div className="admin-inventory__card-metrics">
										<div>
											<strong>{getInventoryAvailable(item)}</strong>
											<span>DISPONIBLE</span>
										</div>
										<div>
											<strong>{item.reserved}</strong>
											<span>RESERVADO</span>
										</div>
										<div>
											<strong>{item.minimum}</strong>
											<span>MÍNIMO</span>
										</div>
									</div>
									<div className="admin-inventory__card-progress">
										<div className="admin-inventory__card-progress-meta">
											<span>Nivel de stock</span>
											<span>{progress}%</span>
										</div>
										<div className="admin-inventory__progress-track">
											<span className={`admin-inventory__progress-bar admin-inventory__progress-bar--${state}`} style={{ width: `${progress}%` }} />
										</div>
									</div>
									<div className="admin-inventory__card-footer">
										<span className={`admin-inventory__chip admin-inventory__chip--${state === 'critico' ? 'red' : state === 'bajo' ? 'amber' : 'green'}`}>
											{state === 'critico' ? 'crítico' : state === 'bajo' ? 'bajo' : 'normal'}
										</span>
										<strong>{formatCurrencyWithDecimals(item.unitPrice * item.total)}</strong>
										<div className="admin-inventory__card-buttons">
											<button type="button" className="admin-inventory__icon-btn admin-inventory__icon-btn--edit" onClick={() => handleStartEdit(item)} title="Editar inventario">
												<IEdit s={13} />
											</button>
											<button type="button" className="admin-inventory__icon-btn admin-inventory__icon-btn--alert" onClick={() => requestReplenishment(item)} title="Generar alerta de reabastecimiento">
												<IAlert s={13} />
											</button>
										</div>
									</div>
								</article>
							)
						})}
					</div>
				) : (
					<div className="admin-inventory__table-wrap">
						<table className="admin-inventory__table">
							<thead>
								<tr>
									<th>PRODUCTO</th>
									<th>CATEGORÍA</th>
									<th>ALMACÉN</th>
									<th>DISP.</th>
									<th>RES.</th>
									<th>MÍN.</th>
									<th>ESTADO</th>
								</tr>
							</thead>
							<tbody>
								{paginatedItems.map((item) => {
									const state = getStockState(item)
									return (
										<tr key={item.id}>
											<td>{item.name}</td>
											<td>{item.category}</td>
											<td>{item.warehouse}</td>
											<td>{getInventoryAvailable(item)}</td>
											<td>{item.reserved}</td>
											<td>{item.minimum}</td>
											<td>
												<span className={`admin-inventory__chip admin-inventory__chip--${state === 'critico' ? 'red' : state === 'bajo' ? 'amber' : 'green'}`}>
													{state === 'critico' ? 'crítico' : state === 'bajo' ? 'bajo' : 'normal'}
												</span>
											</td>
										</tr>
									)
								})}
							</tbody>
						</table>
					</div>
				)}

				<footer className="admin-inventory__footer">
					<p>{filteredItems.length === 0 ? '0 registros' : `${(page - 1) * ROWS_PER_PAGE + 1}-${Math.min(page * ROWS_PER_PAGE, filteredItems.length)} de ${filteredItems.length} registros`}</p>
					<div className="admin-inventory__pager">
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

			<section className="admin-inventory__ops">
				<article className="admin-inventory__ops-card">
					<h4>Alertas y reabastecimiento</h4>
					<p>{lowStockItems.length} referencias en alerta.</p>
					<div className="admin-inventory__ops-list">
						{replenishmentRequests.slice(0, 5).map((request) => (
							<div key={request.id} className="admin-inventory__ops-item">
								<strong>{request.productName}</strong>
								<span>{request.requestedQty} unid. · {request.status}</span>
							</div>
						))}
						{replenishmentRequests.length === 0 && <p className="admin-inventory__ops-empty">Sin solicitudes todavía.</p>}
					</div>
				</article>
			</section>
		</section>
	)
}
