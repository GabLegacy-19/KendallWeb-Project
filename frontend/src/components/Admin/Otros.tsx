import { useEffect, useState } from 'react'
import { AdministracionService } from '../../api'
import type { Almacen, Zona } from '../../api'
import './Otros.css'

function getZonaLabel(zona: Almacen['zona']) {
  if (typeof zona === 'string') {
    return zona
  }

  if (zona && typeof zona === 'object' && 'nombre' in zona && typeof zona.nombre === 'string') {
    return zona.nombre
  }

  return 'Sin zona'
}

export default function Otros() {
  const [zonas, setZonas] = useState<Zona[]>([])
  const [almacenes, setAlmacenes] = useState<Almacen[]>([])
  const [zonaNombre, setZonaNombre] = useState('')
  const [zonaDescripcion, setZonaDescripcion] = useState('')
  const [almacenNombre, setAlmacenNombre] = useState('')
  const [almacenDireccion, setAlmacenDireccion] = useState('')
  const [almacenZonaId, setAlmacenZonaId] = useState<number | undefined>(undefined)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [creatingZona, setCreatingZona] = useState(false)
  const [creatingAlmacen, setCreatingAlmacen] = useState(false)

  useEffect(() => {
    loadAdminData()
  }, [])

  async function loadAdminData() {
    try {
      const [zonasData, almacenesData] = await Promise.all([
        AdministracionService.getZonas(),
        AdministracionService.getAlmacenes(),
      ])

      setZonas(zonasData || [])
      setAlmacenes(almacenesData || [])
      setAlmacenZonaId((prev) => prev ?? zonasData?.[0]?.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la información de administración.')
    }
  }

  async function handleCreateZona(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setMessage(null)

    if (!zonaNombre.trim()) {
      setError('Ingresa el nombre de la zona.')
      return
    }

    try {
      setCreatingZona(true)
      const created = await AdministracionService.crearZona({
        nombre: zonaNombre.trim(),
        descripcion: zonaDescripcion.trim() || undefined,
        activo: true,
      })
      setZonas((prev) => [created, ...prev])
      setZonaNombre('')
      setZonaDescripcion('')
      setMessage(`Zona ${created.nombre} creada correctamente.`)
      setAlmacenZonaId((prev) => prev ?? created.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la zona.')
    } finally {
      setCreatingZona(false)
    }
  }

  async function handleCreateAlmacen(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setMessage(null)

    if (!almacenNombre.trim() || !almacenZonaId) {
      setError('Selecciona una zona y escribe el nombre del almacén.')
      return
    }

    try {
      setCreatingAlmacen(true)
      const created = await AdministracionService.crearAlmacen({
        nombre: almacenNombre.trim(),
        direccion: almacenDireccion.trim() || undefined,
        zonaId: almacenZonaId,
        activo: true,
      })
      setAlmacenes((prev) => [created, ...prev])
      setAlmacenNombre('')
      setAlmacenDireccion('')
      setMessage(`Almacén ${created.nombre} creado correctamente.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el almacén.')
    } finally {
      setCreatingAlmacen(false)
    }
  }

  return (
    <div className="otros-admin container py-4">
      <div className="mb-4">
        <h2 className="h4 mb-2">Gestión de zonas y almacenes</h2>
        <p className="text-muted">Administra las zonas geográficas y los almacenes vinculados al inventario.</p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="alert alert-success" role="alert">
          {message}
        </div>
      )}

      <div className="row gy-4">
        <div className="col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="card-title h5 mb-3">Crear nueva zona</h3>
              <form onSubmit={handleCreateZona}>
                <div className="mb-3">
                  <label className="form-label">Nombre de la zona</label>
                  <input
                    type="text"
                    className="form-control"
                    value={zonaNombre}
                    onChange={(event) => setZonaNombre(event.target.value)}
                    placeholder="Ej. Lima Norte"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Descripción</label>
                  <input
                    type="text"
                    className="form-control"
                    value={zonaDescripcion}
                    onChange={(event) => setZonaDescripcion(event.target.value)}
                    placeholder="Descripción opcional"
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={creatingZona}>
                  {creatingZona ? 'Guardando...' : 'Crear zona'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="card-title h5 mb-3">Crear nuevo almacén</h3>
              <form onSubmit={handleCreateAlmacen}>
                <div className="mb-3">
                  <label className="form-label">Zona</label>
                  <select
                    className="form-select"
                    value={almacenZonaId ?? ''}
                    onChange={(event) => setAlmacenZonaId(Number(event.target.value) || undefined)}
                    required
                  >
                    <option value="">Selecciona una zona</option>
                    {zonas.map((zona) => (
                      <option key={zona.id} value={zona.id}>
                        {zona.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Nombre del almacén</label>
                  <input
                    type="text"
                    className="form-control"
                    value={almacenNombre}
                    onChange={(event) => setAlmacenNombre(event.target.value)}
                    placeholder="Ej. Almacén Sur"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Dirección</label>
                  <input
                    type="text"
                    className="form-control"
                    value={almacenDireccion}
                    onChange={(event) => setAlmacenDireccion(event.target.value)}
                    placeholder="Dirección opcional"
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={creatingAlmacen}>
                  {creatingAlmacen ? 'Guardando...' : 'Crear almacén'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="row gy-4 mt-4">
        <div className="col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="card-title h5 mb-3">Zonas existentes</h3>
              <div className="table-responsive">
                <table className="table table-striped table-borderless align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Zona</th>
                      <th>Descripción</th>
                      <th>Activo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zonas.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center text-muted py-4">
                          No hay zonas registradas.
                        </td>
                      </tr>
                    ) : (
                      zonas.map((zona) => (
                        <tr key={zona.id}>
                          <td>{zona.nombre}</td>
                          <td>{zona.descripcion || 'Sin descripción'}</td>
                          <td>{zona.activo === false ? 'No' : 'Sí'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="card-title h5 mb-3">Almacenes existentes</h3>
              <div className="table-responsive">
                <table className="table table-striped table-borderless align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Almacén</th>
                      <th>Zona</th>
                      <th>Dirección</th>
                    </tr>
                  </thead>
                  <tbody>
                    {almacenes.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center text-muted py-4">
                          No hay almacenes registrados.
                        </td>
                      </tr>
                    ) : (
                      almacenes.map((almacen) => (
                        <tr key={almacen.id}>
                          <td>{almacen.nombre}</td>
                          <td>{getZonaLabel(almacen.zona)}</td>
                          <td>{almacen.direccion || 'Sin dirección'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
