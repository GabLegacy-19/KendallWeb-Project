export type EmployeeStatus = 'Activo' | 'En evaluación' | 'Vacaciones'
export type EmployeeRecord = {
	id: number
	name: string
	position: string
	area: string
	branch: string
	email: string
	shift: string
	status: EmployeeStatus
	startDate: string
	salary: string
}

export const employees: EmployeeRecord[] = [
	{
		id: 1,
		name: 'María Fernanda Rojas',
		position: 'Coordinadora de ventas',
		area: 'Comercial',
		branch: 'Huaraz',
		email: 'mrojas@kendallweb.pe',
		shift: '07:30 - 16:30',
		status: 'Activo',
		startDate: '2022-04-18',
		salary: 'S/ 2,950',
	},
	{
		id: 2,
		name: 'José Luis Paredes',
		position: 'Supervisor de almacén',
		area: 'Inventario',
		branch: 'Chimbote',
		email: 'jparedes@kendallweb.pe',
		shift: '08:00 - 17:00',
		status: 'Activo',
		startDate: '2021-09-03',
		salary: 'S/ 2,650',
	},
	{
		id: 3,
		name: 'Carmen Huamán',
		position: 'Analista de compras',
		area: 'Logística',
		branch: 'Trujillo',
		email: 'chuaman@kendallweb.pe',
		shift: '09:00 - 18:00',
		status: 'Activo',
		startDate: '2023-02-13',
		salary: 'S/ 2,400',
	},
	{
		id: 4,
		name: 'Kevin Torres',
		position: 'Atención al cliente',
		area: 'Soporte',
		branch: 'Huaraz',
		email: 'ktorres@kendallweb.pe',
		shift: '10:00 - 19:00',
		status: 'En evaluación',
		startDate: '2025-03-01',
		salary: 'S/ 1,850',
	},
	{
		id: 5,
		name: 'Lucía Mendoza',
		position: 'Community manager',
		area: 'Marketing',
		branch: 'Remoto',
		email: 'lmendoza@kendallweb.pe',
		shift: 'Flexible',
		status: 'Vacaciones',
		startDate: '2020-11-10',
		salary: 'S/ 2,700',
	},
	{
		id: 6,
		name: 'Andrés Córdova',
		position: 'Auditor interno',
		area: 'Finanzas',
		branch: 'Chimbote',
		email: 'acordova@kendallweb.pe',
		shift: '08:30 - 17:30',
		status: 'Activo',
		startDate: '2022-08-22',
		salary: 'S/ 3,100',
	},
]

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

export const inventoryItems: InventoryItem[] = [
	{ id: 1, name: 'Amistar Xtra 280 SC', category: 'Fungicidas', sku: 'AGRO-FUN-001', warehouse: 'Huaraz', total: 64, reserved: 12, minimum: 30, unit: 'litros', unitPrice: 67.9 },
	{ id: 2, name: 'Roundup Max', category: 'Herbicidas', sku: 'AGRO-HER-014', warehouse: 'Chimbote', total: 38, reserved: 9, minimum: 25, unit: 'litros', unitPrice: 45 },
	{ id: 3, name: 'Nitrato de Potasio Premium', category: 'Fertilizantes', sku: 'AGRO-FER-008', warehouse: 'Trujillo', total: 52, reserved: 18, minimum: 35, unit: 'kg', unitPrice: 89.5 },
	{ id: 4, name: 'Engeo', category: 'Insecticidas', sku: 'AGRO-INS-006', warehouse: 'Huaraz', total: 19, reserved: 5, minimum: 20, unit: 'litros', unitPrice: 124.9 },
	{ id: 5, name: 'Stoller X-Cyte', category: 'Foliares', sku: 'AGRO-FOL-010', warehouse: 'Chimbote', total: 41, reserved: 8, minimum: 24, unit: 'litros', unitPrice: 156 },
	{ id: 6, name: 'Urea 46%', category: 'Fertilizantes', sku: 'AGRO-FER-012', warehouse: 'Trujillo', total: 24, reserved: 6, minimum: 30, unit: 'kg', unitPrice: 52 },
	{ id: 7, name: 'Semilla de maíz híbrida', category: 'Semillas', sku: 'AGRO-SEM-003', warehouse: 'Huaraz', total: 74, reserved: 15, minimum: 40, unit: 'bolsas', unitPrice: 128 },
	{ id: 8, name: 'Bomba de mochila 20L', category: 'Equipos y herramientas', sku: 'AGRO-EQU-002', warehouse: 'Central', total: 16, reserved: 3, minimum: 10, unit: 'unid.', unitPrice: 245 },
]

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

export const supplierRequests: SupplierReplenishmentRequest[] = [
	{
		id: 1,
		productName: 'Engeo',
		category: 'Insecticidas',
		supplier: 'Syngenta Perú',
		requestedQty: 24,
		currentStock: 19,
		minimumStock: 20,
		requestedAt: '2026-05-21',
		status: 'Enviado',
		notes: 'Reposición prioritaria para campaña de control de plagas.',
	},
	{
		id: 2,
		productName: 'Urea 46%',
		category: 'Fertilizantes',
		supplier: 'Yara',
		requestedQty: 36,
		currentStock: 24,
		minimumStock: 30,
		requestedAt: '2026-05-20',
		status: 'Pendiente',
		notes: 'Se requiere completar stock antes del siguiente despacho.',
	},
	{
		id: 3,
		productName: 'Stoller X-Cyte',
		category: 'Foliares',
		supplier: 'Stoller Andina',
		requestedQty: 18,
		currentStock: 41,
		minimumStock: 24,
		requestedAt: '2026-05-19',
		status: 'Confirmado',
		notes: 'Proveedor confirmó despacho en 48 horas.',
	},
]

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

export const stockEntries: StockEntryRecord[] = [
	{
		id: 1,
		productName: 'Amistar Xtra 280 SC',
		sku: 'AGRO-FUN-001',
		quantity: 12,
		receivedFrom: 'Syngenta Perú',
		receivedAt: '2026-05-21',
		warehouse: 'Huaraz',
		updatedStock: 64,
		notedBy: 'José Luis Paredes',
	},
	{
		id: 2,
		productName: 'Roundup Max',
		sku: 'AGRO-HER-014',
		quantity: 8,
		receivedFrom: 'Bayer',
		receivedAt: '2026-05-20',
		warehouse: 'Chimbote',
		updatedStock: 38,
		notedBy: 'Carmen Huamán',
	},
]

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

export const formatDate = (value: string) =>
	new Intl.DateTimeFormat('es-PE', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
	}).format(new Date(`${value}T00:00:00`))

export const getInventoryAvailable = (item: InventoryItem) => item.total - item.reserved

export const getLowStockItems = () =>
	inventoryItems.filter((item) => item.total <= item.minimum || getInventoryAvailable(item) <= item.minimum * 0.5)

export const getTotalInventoryUnits = () => inventoryItems.reduce((sum, item) => sum + item.total, 0)

export const getPendingRequests = () => registrationRequests.filter((request) => request.status === 'Pendiente')

export const getApprovedRequests = () => registrationRequests.filter((request) => request.status === 'Aprobada')

export const getTopClients = () =>
	[...clientBenefits].sort((left, right) => right.annualSpend - left.annualSpend)

export const getPendingSupplierRequests = () => supplierRequests.filter((request) => request.status === 'Pendiente')
