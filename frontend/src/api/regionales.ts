import type { Usuario } from './types'

export interface RegionalEmployee {
  id: number
  name: string
  role: string
  region: string
  zoneId: number
  phone: string
  availability: string
  focus: string
}

const REGIONAL_EMPLOYEES: Record<number, RegionalEmployee> = {
  1: {
    id: 1,
    name: 'María Paredes',
    role: 'Coordinadora regional',
    region: 'Norte Chico',
    zoneId: 1,
    phone: '+51 987 456 321',
    availability: 'Disponible hoy',
    focus: 'Seguimiento y despacho',
  },
  2: {
    id: 2,
    name: 'Alex Mendoza',
    role: 'Asesor de entregas',
    region: 'La Libertad',
    zoneId: 2,
    phone: '+51 945 221 774',
    availability: 'Disponible en 15 min',
    focus: 'Ruta y entrega',
  },
  3: {
    id: 3,
    name: 'Renzo Salazar',
    role: 'Supervisor regional',
    region: 'Ancash',
    zoneId: 3,
    phone: '+51 961 334 809',
    availability: 'Disponible esta tarde',
    focus: 'Coordinación y soporte',
  },
}

export function getZonaLabel(zonaId?: number) {
  switch (zonaId) {
    case 1:
      return 'Norte chico'
    case 2:
      return 'La libertad'
    case 3:
      return 'Ancash'
    default:
      return 'Zona no registrada'
  }
}

export function getRegionalEmployeeForZone(zonaId?: number): RegionalEmployee {
  return REGIONAL_EMPLOYEES[zonaId ?? 0] ?? REGIONAL_EMPLOYEES[1]
}

export function getRegionalEmployeeForUser(usuario?: Pick<Usuario, 'zonaId'> | null) {
  return getRegionalEmployeeForZone(usuario?.zonaId)
}

export function getAllRegionalEmployees() {
  return Object.values(REGIONAL_EMPLOYEES)
}
