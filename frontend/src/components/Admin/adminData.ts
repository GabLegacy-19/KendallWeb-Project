export type InventoryItem = {
	id: number
	name: string
	category: string
	sku: string
	warehouse: string
	total: number
	reserved: number
	minimum: number
	unit: string
	unitPrice: number
}

export type StockEntryRecord = {
	id: number
	productName: string
	sku: string
	quantity: number
	receivedFrom: string
	receivedAt: string
	warehouse: string
	updatedStock: number
	notedBy: string
}

export type SupplierReplenishmentRequest = {
	id: number
	productName: string
	category: string
	supplier: string
	requestedQty: number
	currentStock: number
	minimumStock: number
	requestedAt: string
	status: 'Pendiente' | 'Enviado' | 'Confirmado' | 'Recibido'
	notes: string
}

export const formatCurrency = (amount: number) =>
	new Intl.NumberFormat('es-PE', {
		style: 'currency',
		currency: 'PEN',
		maximumFractionDigits: 0,
	}).format(amount)

export const formatCurrencyWithDecimals = (amount: number) =>
	new Intl.NumberFormat('es-PE', {
		style: 'currency',
		currency: 'PEN',
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(amount)

export const formatDate = (value?: string) => {
	if (!value) return ''
	const raw = value.includes('T') ? value : `${value}T00:00:00`
	const d = new Date(raw)
	if (Number.isNaN(d.getTime())) return value
	return new Intl.DateTimeFormat('es-PE', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
	}).format(d)
}

export const getInventoryAvailable = (item: InventoryItem) => item.total - item.reserved

export type AdminAccount = {
	id: number
	name: string
	role: string
	branch: string
	email: string
	phone: string
	permissions: string[]
	status: 'Activo' | 'En revisión' | 'Suspendido'
	lastAccess: string
}

export const adminAccounts: AdminAccount[] = [
	{
		id: 1,
		name: 'María Fernanda Rojas',
		role: 'Administradora comercial',
		branch: 'Huaraz',
		email: 'mrojas.admin@kendallweb.pe',
		phone: '987 321 441',
		permissions: ['Ventas', 'Clientes', 'Reportes'],
		status: 'Activo',
		lastAccess: '2026-05-22 08:15',
	},
	{
		id: 2,
		name: 'José Luis Paredes',
		role: 'Administrador de almacén',
		branch: 'Chimbote',
		email: 'jparedes.admin@kendallweb.pe',
		phone: '945 884 110',
		permissions: ['Inventario', 'Reabastecimiento'],
		status: 'Activo',
		lastAccess: '2026-05-22 09:42',
	},
]

export type RegistrationRequest = {
	id: number
	name: string
	role: string
	branch: string
	email: string
	phone: string
	requestedAt: string
	modality: 'Nueva cuenta' | 'Reingreso'
	notes: string
	status: 'Pendiente' | 'Aprobada' | 'Rechazada'
}

export const registrationRequests: RegistrationRequest[] = [
	{
		id: 1,
		name: 'Daniela Cueva',
		role: 'Auxiliar de ventas',
		branch: 'Huaraz',
		email: 'daniela.cueva@kendallweb.pe',
		phone: '987 231 442',
		requestedAt: '2026-05-20',
		modality: 'Nueva cuenta',
		notes: 'Acceso solicitado al módulo de caja y catálogo.',
		status: 'Pendiente',
	},
	{
		id: 2,
		name: 'Víctor Alvarado',
		role: 'Operador de almacén',
		branch: 'Chimbote',
		email: 'victor.alvarado@kendallweb.pe',
		phone: '945 008 778',
		requestedAt: '2026-05-19',
		modality: 'Nueva cuenta',
		notes: 'Ingreso por temporada alta con turno de tarde.',
		status: 'Pendiente',
	},
	{
		id: 3,
		name: 'Paola Santillán',
		role: 'Supervisora comercial',
		branch: 'Trujillo',
		email: 'paola.santillan@kendallweb.pe',
		phone: '976 440 110',
		requestedAt: '2026-05-18',
		modality: 'Reingreso',
		notes: 'Reactivación luego de actualización de contrato.',
		status: 'Pendiente',
	},
	{
		id: 4,
		name: 'Erick Salas',
		role: 'Técnico de soporte',
		branch: 'Remoto',
		email: 'erick.salas@kendallweb.pe',
		phone: '933 820 501',
		requestedAt: '2026-05-17',
		modality: 'Nueva cuenta',
		notes: 'Pendiente validación de documentos internos.',
		status: 'Pendiente',
	},
]

export type ClientBenefit = {
	id: number
	name: string
	type: 'Mayorista' | 'Menorista' | 'Mixto'
	purchases: number
	annualSpend: number
	discount: number
	lastPurchase: string
	favoriteCategory: string
	branch: string
	tier: 'Bronce' | 'Plata' | 'Oro' | 'Platino'
}

export const clientBenefits: ClientBenefit[] = [
	{ id: 1, name: 'Distribuidora Norte S.A.C.', type: 'Mayorista', purchases: 184, annualSpend: 148320, discount: 12, lastPurchase: '2026-05-21', favoriteCategory: 'Abarrotes', branch: 'Huaraz', tier: 'Platino' },
	{ id: 2, name: 'Mercado Central de Huaraz', type: 'Mixto', purchases: 122, annualSpend: 92340, discount: 10, lastPurchase: '2026-05-20', favoriteCategory: 'Limpieza', branch: 'Huaraz', tier: 'Oro' },
	{ id: 3, name: 'Bodega El Rincón', type: 'Menorista', purchases: 98, annualSpend: 47650, discount: 8, lastPurchase: '2026-05-19', favoriteCategory: 'Snacks', branch: 'Chimbote', tier: 'Plata' },
	{ id: 4, name: 'Mayorista Andina', type: 'Mayorista', purchases: 211, annualSpend: 187430, discount: 14, lastPurchase: '2026-05-21', favoriteCategory: 'Abarrotes', branch: 'Trujillo', tier: 'Platino' },
	{ id: 5, name: 'Mini Market Primavera', type: 'Menorista', purchases: 61, annualSpend: 28410, discount: 6, lastPurchase: '2026-05-18', favoriteCategory: 'Hogar', branch: 'Huaraz', tier: 'Bronce' },
	{ id: 6, name: 'Importadora Pacífico', type: 'Mayorista', purchases: 156, annualSpend: 133200, discount: 11, lastPurchase: '2026-05-20', favoriteCategory: 'Conservas', branch: 'Chimbote', tier: 'Oro' },
]
