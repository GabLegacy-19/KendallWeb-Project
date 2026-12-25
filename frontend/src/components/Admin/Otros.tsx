import { useEffect, useState } from 'react'
import { AdministracionService } from '../../api'
import type { Almacen, Zona } from '../../api'
import { ICheck, IEdit, IMapPin, IPlus, ISearch, ITrash, IWarehouse, IX } from './figmaIcons'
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

function getZonaCode(index: number) {
  return `Z-${String(index + 1).padStart(2, '0')}`
}

function getAlmacenCode(index: number) {
  return `A-${String(index + 1).padStart(2, '0')}`
}

function getZonaIdFromAlmacen(almacen: Almacen) {
  if (typeof almacen.zonaId === 'number') {
    return almacen.zonaId
  }

  if (typeof almacen.zona === 'object' && almacen.zona !== null && typeof almacen.zona.id === 'number') {
    return almacen.zona.id
  }

  return undefined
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
  const [searchZona, setSearchZona] = useState('')
  const [searchAlmacen, setSearchAlmacen] = useState('')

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

  async function handleToggleZonaStatus(zona: Zona) {
    try {
      setError(null)
      setMessage(null)
      const updated = await AdministracionService.actualizarZona(zona.id, {
        nombre: zona.nombre,
        descripcion: zona.descripcion,
        activo: zona.activo === false,
      })
      setZonas((prev) => prev.map((item) => (item.id === zona.id ? updated : item)))
      setMessage(`Zona ${updated.nombre} ${updated.activo === false ? 'desactivada' : 'activada'} correctamente.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estado de la zona.')
    }
  }

  async function handleToggleAlmacenStatus(almacen: Almacen) {
    try {
      const zonaId = getZonaIdFromAlmacen(almacen)
      if (!zonaId) {
        setError('No se encontró una zona válida para este almacén.')
        return
      }

      setError(null)
      setMessage(null)
      const updated = await AdministracionService.actualizarAlmacen(almacen.id, {
        nombre: almacen.nombre,
        direccion: almacen.direccion,
        zonaId,
        activo: almacen.activo === false,
      })
      setAlmacenes((prev) => prev.map((item) => (item.id === almacen.id ? updated : item)))
      setMessage(`Almacén ${updated.nombre} ${updated.activo === false ? 'desactivado' : 'activado'} correctamente.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estado del almacén.')
    }
  }

  const filteredZonas = zonas.filter((zona) => {
    const term = searchZona.trim().toLowerCase()
    if (!term) {
      return true
    }

    const text = [zona.nombre, zona.descripcion || '', zona.activo === false ? 'inactiva' : 'activa'].join(' ').toLowerCase()
    return text.includes(term)
  })

  const filteredAlmacenes = almacenes.filter((almacen) => {
    const term = searchAlmacen.trim().toLowerCase()
    if (!term) {
      return true
    }

    const text = [
      almacen.nombre,
      almacen.direccion || '',
      getZonaLabel(almacen.zona),
      almacen.activo === false ? 'inactivo' : 'activo',
    ]
      .join(' ')
      .toLowerCase()

    return text.includes(term)
  })

  return (
    <div className="otros-admin py-2">

      {error && (
        <div className="alert alert-danger otros-admin__alert" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="alert alert-success otros-admin__alert" role="alert">
          {message}
        </div>
      )}

      <div className="otros-admin__grid">
        <section className="otros-admin__panel card shadow-sm">
          <div className="card-body p-4">
            <div className="otros-admin__panel-title">
              <span className="otros-admin__dot" aria-hidden="true" />
              <IMapPin s={17} />
              <h3>Gestión de zonas</h3>
            </div>

            <form onSubmit={handleCreateZona}>
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-6">
                  <label className="form-label">Nombre de zona</label>
                  <input
                    type="text"
                    className="form-control"
                    value={zonaNombre}
                    onChange={(event) => setZonaNombre(event.target.value)}
                    placeholder="Ej. Ancash Norte"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Región</label>
                  <input
                    type="text"
                    className="form-control"
                    value={zonaDescripcion}
                    onChange={(event) => setZonaDescripcion(event.target.value)}
                    placeholder="Ej. Ancash"
                  />
                </div>
              </div>

              <div className="otros-admin__form-actions">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setZonaNombre('')
                    setZonaDescripcion('')
                  }}
                  disabled={creatingZona}
                >
                  <IX s={13} />
                  <span>Cancelar</span>
                </button>
                <button type="submit" className="btn btn-success" disabled={creatingZona}>
                  <IPlus s={14} />
                  <span>{creatingZona ? 'Guardando...' : 'Agregar zona'}</span>
                </button>
              </div>
            </form>

            <div className="otros-admin__divider" />

            <div className="otros-admin__search">
              <ISearch s={16} />
              <input
                type="text"
                className="form-control"
                value={searchZona}
                onChange={(event) => setSearchZona(event.target.value)}
                placeholder="Buscar..."
                aria-label="Buscar zonas"
              />
            </div>

            <div className="table-responsive otros-admin__table-wrap">
              <table className="table align-middle mb-0 otros-admin__table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>ZONA</th>
                    <th>REGIÓN</th>
                    <th>ESTADO</th>
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredZonas.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No hay zonas registradas.
                      </td>
                    </tr>
                  ) : (
                    filteredZonas.map((zona, index) => (
                      <tr key={zona.id}>
                        <td className="otros-admin__id">{getZonaCode(index)}</td>
                        <td className="otros-admin__main-cell">
                          {editingZonaId === zona.id && zonaEditForm ? (
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              value={zonaEditForm.nombre}
                              onChange={(event) =>
                                setZonaEditForm((prev) => (prev ? { ...prev, nombre: event.target.value } : prev))
                              }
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
                              onChange={(event) =>
                                setZonaEditForm((prev) => (prev ? { ...prev, descripcion: event.target.value } : prev))
                              }
                            />
                          ) : (
                            zona.descripcion || 'Sin región'
                          )}
                        </td>
                        <td>
                          {editingZonaId === zona.id && zonaEditForm ? (
                            <select
                              className="form-select form-select-sm"
                              value={zonaEditForm.activo ? 'true' : 'false'}
                              onChange={(event) =>
                                setZonaEditForm((prev) => (prev ? { ...prev, activo: event.target.value === 'true' } : prev))
                              }
                            >
                              <option value="true">Activa</option>
                              <option value="false">Inactiva</option>
                            </select>
                          ) : (
                            <span className={`otros-admin__status ${zona.activo === false ? 'otros-admin__status--off' : ''}`}>
                              {zona.activo === false ? 'Inactiva' : 'Activa'}
                            </span>
                          )}
                        </td>
                        <td>
                          {editingZonaId === zona.id ? (
                            <div className="otros-admin__actions">
                              <button type="button" className="otros-admin__icon-btn otros-admin__icon-btn--ok" onClick={handleSaveZona} disabled={savingZona}>
                                <ICheck s={13} />
                              </button>
                              <button type="button" className="otros-admin__icon-btn" onClick={handleCancelZonaEdit} disabled={savingZona}>
                                <IX s={13} />
                              </button>
                            </div>
                          ) : (
                            <div className="otros-admin__actions">
                              <button type="button" className="otros-admin__icon-btn otros-admin__icon-btn--ok" onClick={() => handleEditZona(zona)} title="Editar zona">
                                <IEdit s={13} />
                              </button>
                              <button type="button" className="otros-admin__icon-btn otros-admin__icon-btn--danger" onClick={() => handleToggleZonaStatus(zona)} title={zona.activo === false ? 'Activar zona' : 'Desactivar zona'}>
                                <ITrash s={13} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="otros-admin__panel card shadow-sm">
          <div className="card-body p-4">
            <div className="otros-admin__panel-title">
              <span className="otros-admin__dot" aria-hidden="true" />
              <IWarehouse s={17} />
              <h3>Gestión de almacenes</h3>
            </div>

            <form onSubmit={handleCreateAlmacen}>
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-6">
                  <label className="form-label">Nombre del almacén</label>
                  <input
                    type="text"
                    className="form-control"
                    value={almacenNombre}
                    onChange={(event) => setAlmacenNombre(event.target.value)}
                    placeholder="Ej. Almacén Central"
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Zona asignada</label>
                  <select
                    className="form-select"
                    value={almacenZonaId ?? ''}
                    onChange={(event) => setAlmacenZonaId(Number(event.target.value) || undefined)}
                    required
                  >
                    <option value="">Seleccionar zona</option>
                    {zonas.map((zona) => (
                      <option key={zona.id} value={zona.id}>
                        {zona.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Dirección</label>
                  <input
                    type="text"
                    className="form-control"
                    value={almacenDireccion}
                    onChange={(event) => setAlmacenDireccion(event.target.value)}
                    placeholder="Dirección del almacén"
                  />
                </div>
              </div>

              <div className="otros-admin__form-actions">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setAlmacenNombre('')
                    setAlmacenDireccion('')
                  }}
                  disabled={creatingAlmacen}
                >
                  <IX s={13} />
                  <span>Cancelar</span>
                </button>
                <button type="submit" className="btn btn-success" disabled={creatingAlmacen}>
                  <IPlus s={14} />
                  <span>{creatingAlmacen ? 'Guardando...' : 'Agregar almacén'}</span>
                </button>
              </div>
            </form>

            <div className="otros-admin__divider" />

            <div className="otros-admin__search">
              <ISearch s={16} />
              <input
                type="text"
                className="form-control"
                value={searchAlmacen}
                onChange={(event) => setSearchAlmacen(event.target.value)}
                placeholder="Buscar..."
                aria-label="Buscar almacenes"
              />
            </div>

            <div className="table-responsive otros-admin__table-wrap">
              <table className="table align-middle mb-0 otros-admin__table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>ALMACÉN</th>
                    <th>ZONA</th>
                    <th>DIRECCIÓN</th>
                    <th>ESTADO</th>
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAlmacenes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        No hay almacenes registrados.
                      </td>
                    </tr>
                  ) : (
                    filteredAlmacenes.map((almacen, index) => (
                      <tr key={almacen.id}>
                        <td className="otros-admin__id">{getAlmacenCode(index)}</td>
                        <td className="otros-admin__main-cell">
                          {editingAlmacenId === almacen.id && almacenEditForm ? (
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              value={almacenEditForm.nombre}
                              onChange={(event) =>
                                setAlmacenEditForm((prev) => (prev ? { ...prev, nombre: event.target.value } : prev))
                              }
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
                              onChange={(event) =>
                                setAlmacenEditForm((prev) => (prev ? { ...prev, zonaId: Number(event.target.value) || undefined } : prev))
                              }
                            >
                              <option value="">Seleccionar zona</option>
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
                              onChange={(event) =>
                                setAlmacenEditForm((prev) => (prev ? { ...prev, direccion: event.target.value } : prev))
                              }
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
                              onChange={(event) =>
                                setAlmacenEditForm((prev) => (prev ? { ...prev, activo: event.target.value === 'true' } : prev))
                              }
                            >
                              <option value="true">Activo</option>
                              <option value="false">Inactivo</option>
                            </select>
                          ) : (
                            <span className={`otros-admin__status ${almacen.activo === false ? 'otros-admin__status--off' : ''}`}>
                              {almacen.activo === false ? 'Inactivo' : 'Activo'}
                            </span>
                          )}
                        </td>
                        <td>
                          {editingAlmacenId === almacen.id ? (
                            <div className="otros-admin__actions">
                              <button type="button" className="otros-admin__icon-btn otros-admin__icon-btn--ok" onClick={handleSaveAlmacen} disabled={savingAlmacen}>
                                <ICheck s={13} />
                              </button>
                              <button type="button" className="otros-admin__icon-btn" onClick={handleCancelAlmacenEdit} disabled={savingAlmacen}>
                                <IX s={13} />
                              </button>
                            </div>
                          ) : (
                            <div className="otros-admin__actions">
                              <button type="button" className="otros-admin__icon-btn otros-admin__icon-btn--ok" onClick={() => handleEditAlmacen(almacen)} title="Editar almacén">
                                <IEdit s={13} />
                              </button>
                              <button type="button" className="otros-admin__icon-btn otros-admin__icon-btn--danger" onClick={() => handleToggleAlmacenStatus(almacen)} title={almacen.activo === false ? 'Activar almacén' : 'Desactivar almacén'}>
                                <ITrash s={13} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
