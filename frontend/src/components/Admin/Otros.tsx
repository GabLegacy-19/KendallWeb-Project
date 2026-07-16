import { useEffect, useState } from 'react'
import { AdministracionService } from '../../api'
import type { Almacen, Zona } from '../../api'
import './Otros.css'

type ZonaEditForm = {
  nombre: string
  descripcion: string
  activo: boolean
}

type AlmacenEditForm = {
  nombre: string
  direccion: string
  zonaId?: number
  activo: boolean
}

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
  const [editingZonaId, setEditingZonaId] = useState<number | null>(null)
  const [editingAlmacenId, setEditingAlmacenId] = useState<number | null>(null)
  const [zonaEditForm, setZonaEditForm] = useState<ZonaEditForm | null>(null)
  const [almacenEditForm, setAlmacenEditForm] = useState<AlmacenEditForm | null>(null)
  const [zonaNombre, setZonaNombre] = useState('')
  const [zonaDescripcion, setZonaDescripcion] = useState('')
  const [almacenNombre, setAlmacenNombre] = useState('')
  const [almacenDireccion, setAlmacenDireccion] = useState('')
  const [almacenZonaId, setAlmacenZonaId] = useState<number | undefined>(undefined)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [creatingZona, setCreatingZona] = useState(false)
  const [creatingAlmacen, setCreatingAlmacen] = useState(false)
  const [savingZona, setSavingZona] = useState(false)
  const [savingAlmacen, setSavingAlmacen] = useState(false)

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

  function handleEditZona(zona: Zona) {
    setEditingZonaId(zona.id)
    setZonaEditForm({
      nombre: zona.nombre,
      descripcion: zona.descripcion || '',
      activo: zona.activo !== false,
    })
    setMessage(null)
    setError(null)
  }

  function handleCancelZonaEdit() {
    setEditingZonaId(null)
    setZonaEditForm(null)
  }

  async function handleSaveZona() {
    if (!editingZonaId || !zonaEditForm) {
      return
    }

    if (!zonaEditForm.nombre.trim()) {
      setError('Ingresa el nombre de la zona.')
      return
    }

    try {
      setSavingZona(true)
      setError(null)
      setMessage(null)
      const updated = await AdministracionService.actualizarZona(editingZonaId, {
        nombre: zonaEditForm.nombre.trim(),
        descripcion: zonaEditForm.descripcion.trim() || undefined,
        activo: zonaEditForm.activo,
      })
      setZonas((prev) => prev.map((zona) => (zona.id === editingZonaId ? updated : zona)))
      setMessage(`Zona ${updated.nombre} actualizada correctamente.`)
      handleCancelZonaEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar la zona.')
    } finally {
      setSavingZona(false)
    }
  }

  function handleEditAlmacen(almacen: Almacen) {
    setEditingAlmacenId(almacen.id)
    setAlmacenEditForm({
      nombre: almacen.nombre,
      direccion: almacen.direccion || '',
      zonaId: almacen.zonaId ?? (typeof almacen.zona === 'object' ? almacen.zona?.id : undefined),
      activo: almacen.activo !== false,
    })
    setMessage(null)
    setError(null)
  }

  function handleCancelAlmacenEdit() {
    setEditingAlmacenId(null)
    setAlmacenEditForm(null)
  }

  async function handleSaveAlmacen() {
    if (!editingAlmacenId || !almacenEditForm) {
      return
    }

    if (!almacenEditForm.nombre.trim() || !almacenEditForm.zonaId) {
      setError('Selecciona una zona y escribe el nombre del almacén.')
      return
    }

    try {
      setSavingAlmacen(true)
      setError(null)
      setMessage(null)
      const updated = await AdministracionService.actualizarAlmacen(editingAlmacenId, {
        nombre: almacenEditForm.nombre.trim(),
        direccion: almacenEditForm.direccion.trim() || undefined,
        zonaId: almacenEditForm.zonaId,
        activo: almacenEditForm.activo,
      })
      setAlmacenes((prev) => prev.map((almacen) => (almacen.id === editingAlmacenId ? updated : almacen)))
      setMessage(`Almacén ${updated.nombre} actualizado correctamente.`)
      handleCancelAlmacenEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el almacén.')
    } finally {
      setSavingAlmacen(false)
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
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zonas.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center text-muted py-4">
                          No hay zonas registradas.
                        </td>
                      </tr>
                    ) : (
                      zonas.map((zona) => (
                        <tr key={zona.id}>
                          <td>
                            {editingZonaId === zona.id && zonaEditForm ? (
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={zonaEditForm.nombre}
                                onChange={(event) => setZonaEditForm((prev) => prev ? { ...prev, nombre: event.target.value } : prev)}
                              />
                            ) : (
                              zona.nombre
                            )}
                          </td>
                          <td>
                            {editingZonaId === zona.id && zonaEditForm ? (
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={zonaEditForm.descripcion}
                                onChange={(event) => setZonaEditForm((prev) => prev ? { ...prev, descripcion: event.target.value } : prev)}
                              />
                            ) : (
                              zona.descripcion || 'Sin descripción'
                            )}
                          </td>
                          <td>
                            {editingZonaId === zona.id && zonaEditForm ? (
                              <select
                                className="form-select form-select-sm"
                                value={zonaEditForm.activo ? 'true' : 'false'}
                                onChange={(event) => setZonaEditForm((prev) => prev ? { ...prev, activo: event.target.value === 'true' } : prev)}
                              >
                                <option value="true">Sí</option>
                                <option value="false">No</option>
                              </select>
                            ) : (
                              zona.activo === false ? 'No' : 'Sí'
                            )}
                          </td>
                          <td className="otros-admin__actions">
                            {editingZonaId === zona.id ? (
                              <>
                                <button type="button" className="btn btn-sm btn-primary" onClick={handleSaveZona} disabled={savingZona}>
                                  {savingZona ? 'Guardando...' : 'Guardar'}
                                </button>
                                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleCancelZonaEdit} disabled={savingZona}>
                                  Cancelar
                                </button>
                              </>
                            ) : (
                              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleEditZona(zona)}>
                                Editar
                              </button>
                            )}
                          </td>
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
                      <th>Activo</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {almacenes.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-muted py-4">
                          No hay almacenes registrados.
                        </td>
                      </tr>
                    ) : (
                      almacenes.map((almacen) => (
                        <tr key={almacen.id}>
                          <td>
                            {editingAlmacenId === almacen.id && almacenEditForm ? (
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={almacenEditForm.nombre}
                                onChange={(event) => setAlmacenEditForm((prev) => prev ? { ...prev, nombre: event.target.value } : prev)}
                              />
                            ) : (
                              almacen.nombre
                            )}
                          </td>
                          <td>
                            {editingAlmacenId === almacen.id && almacenEditForm ? (
                              <select
                                className="form-select form-select-sm"
                                value={almacenEditForm.zonaId ?? ''}
                                onChange={(event) => setAlmacenEditForm((prev) => prev ? { ...prev, zonaId: Number(event.target.value) || undefined } : prev)}
                              >
                                <option value="">Selecciona una zona</option>
                                {zonas.map((zona) => (
                                  <option key={zona.id} value={zona.id}>
                                    {zona.nombre}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              getZonaLabel(almacen.zona)
                            )}
                          </td>
                          <td>
                            {editingAlmacenId === almacen.id && almacenEditForm ? (
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={almacenEditForm.direccion}
                                onChange={(event) => setAlmacenEditForm((prev) => prev ? { ...prev, direccion: event.target.value } : prev)}
                              />
                            ) : (
                              almacen.direccion || 'Sin dirección'
                            )}
                          </td>
                          <td>
                            {editingAlmacenId === almacen.id && almacenEditForm ? (
                              <select
                                className="form-select form-select-sm"
                                value={almacenEditForm.activo ? 'true' : 'false'}
                                onChange={(event) => setAlmacenEditForm((prev) => prev ? { ...prev, activo: event.target.value === 'true' } : prev)}
                              >
                                <option value="true">Sí</option>
                                <option value="false">No</option>
                              </select>
                            ) : (
                              almacen.activo === false ? 'No' : 'Sí'
                            )}
                          </td>
                          <td className="otros-admin__actions">
                            {editingAlmacenId === almacen.id ? (
                              <>
                                <button type="button" className="btn btn-sm btn-primary" onClick={handleSaveAlmacen} disabled={savingAlmacen}>
                                  {savingAlmacen ? 'Guardando...' : 'Guardar'}
                                </button>
                                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleCancelAlmacenEdit} disabled={savingAlmacen}>
                                  Cancelar
                                </button>
                              </>
                            ) : (
                              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleEditAlmacen(almacen)}>
                                Editar
                              </button>
                            )}
                          </td>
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
