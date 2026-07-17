import { useEffect, useMemo, useState } from 'react'
import { AdministracionService, ProductosService } from '../../api'
import type { Almacen, Categoria, Producto } from '../../api'
import { formatCurrencyWithDecimals } from './adminData'
import { IAlert, IBox, ICheck, IClipboard, IEdit, IGrid, IPlus, ISearch, ITrash, IX } from './figmaIcons'
import './CrearProducto.css'

interface CrearProductoProps {
  onCreated?: () => void
}

type PanelMode = 'closed' | 'new' | 'edit'
type ViewMode = 'table' | 'grid'

type ZonaOption = {
  id: number
  nombre: string
  descripcion?: string
  activo?: boolean
}

const PER_PAGE = 6

function getAlmacenZonaId(almacen: Almacen): number | undefined {
  if (typeof almacen.zonaId === 'number') {
    return almacen.zonaId
  }

  if (typeof almacen.zona === 'object' && almacen.zona !== null && typeof almacen.zona.id === 'number') {
    return almacen.zona.id
  }

  const zonaAsNumber = Number(almacen.zona)
  if (Number.isFinite(zonaAsNumber) && zonaAsNumber > 0) {
    return zonaAsNumber
  }

  return undefined
}

function getCategoriaNombre(producto: Producto): string {
  if (typeof producto.categoria === 'string') {
    return producto.categoria
  }

  return producto.categoria?.nombre || 'Sin categoría'
}

function getProductCode(producto: Producto, index: number): string {
  const seed = Number(producto.id) || index + 1
  return `PRD-${String(seed).padStart(3, '0')}`
}

function getProductImage(producto: Producto): string {
  return producto.imagen || producto.imagenUrl || 'https://via.placeholder.com/96x96?text=IMG'
}

function getDiscountPercent(producto: Producto): number {
  return Number(producto.descuentoPorcentaje ?? producto.descuento ?? 0)
}

function getDiscountedPrice(producto: Producto): number {
  const discount = getDiscountPercent(producto)
  if (!discount) {
    return Number(producto.precio || 0)
  }
  return Number(producto.precio || 0) * (1 - discount / 100)
}

function getStockState(producto: Producto): 'out' | 'low' | 'ok' {
  const stock = Number(producto.stock || 0)
  const min = Number(producto.stockMinimo || 0)
  if (stock <= 0) {
    return 'out'
  }
  if (stock <= min) {
    return 'low'
  }
  return 'ok'
}

function getStockProgress(producto: Producto): number {
  const stock = Number(producto.stock || 0)
  const min = Math.max(Number(producto.stockMinimo || 1), 1)
  return Math.min(100, Math.round((stock / (min * 3)) * 100))
}

function resolveZonaIdFromProducto(producto: Producto, almacenesById: Map<number, Almacen>): number | undefined {
  if (typeof producto.zonaId === 'number') {
    return producto.zonaId
  }

  if (typeof producto.almacenId !== 'number') {
    return undefined
  }

  const almacen = almacenesById.get(producto.almacenId)
  if (!almacen) {
    return undefined
  }

  return getAlmacenZonaId(almacen)
}

export default function CrearProducto({ onCreated }: CrearProductoProps) {
  const [nombre, setNombre] = useState('')
  const [marca, setMarca] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [presentacion, setPresentacion] = useState('')
  const [unidad, setUnidad] = useState('unidad')
  const [precio, setPrecio] = useState('0')
  const [descuento, setDescuento] = useState('0')
  const [stock, setStock] = useState('0')
  const [stockMinimo, setStockMinimo] = useState('0')
  const [zonaId, setZonaId] = useState<number | undefined>(undefined)
  const [almacenId, setAlmacenId] = useState<number | undefined>(undefined)
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)
  const [imagenFile, setImagenFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [zonas, setZonas] = useState<ZonaOption[]>([])
  const [almacenes, setAlmacenes] = useState<Almacen[]>([])

  const [filterCategoryId, setFilterCategoryId] = useState<number | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'activo' | 'inactivo'>('all')
  const [filterZonaId, setFilterZonaId] = useState<number | 'all'>('all')
  const [filterTerm, setFilterTerm] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [page, setPage] = useState(1)

  const [editingProducto, setEditingProducto] = useState<Producto | null>(null)
  const [panelMode, setPanelMode] = useState<PanelMode>('closed')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [categoriasData, productosData, zonasData, almacenesData] = await Promise.all([
          ProductosService.getCategorias(),
          ProductosService.getProductos(),
          AdministracionService.getZonas(),
          AdministracionService.getAlmacenes(),
        ])

        setCategorias(categoriasData || [])
        setProductos(productosData || [])
        setZonas(zonasData || [])
        setAlmacenes(almacenesData || [])

        setCategoriaId((prev) => prev ?? categoriasData?.[0]?.id)
        setZonaId((prev) => prev ?? zonasData?.[0]?.id)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo cargar el catálogo de productos.')
      }
    }

    loadInitialData()
  }, [])

  useEffect(() => {
    if (!imagenFile) {
      return
    }

    const objectUrl = URL.createObjectURL(imagenFile)
    setImagePreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imagenFile])

  const almacenesFiltrados = useMemo(() => {
    return almacenes.filter((almacen) => {
      if (!zonaId) {
        return true
      }
      return getAlmacenZonaId(almacen) === zonaId
    })
  }, [almacenes, zonaId])

  const almacenesById = useMemo(() => {
    return new Map(almacenes.map((almacen) => [almacen.id, almacen]))
  }, [almacenes])

  const zonasById = useMemo(() => {
    return new Map(zonas.map((zona) => [zona.id, zona]))
  }, [zonas])

  useEffect(() => {
    if (almacenes.length === 0) {
      setAlmacenId(undefined)
      return
    }

    setAlmacenId((prev) => {
      if (prev && almacenesFiltrados.some((almacen) => almacen.id === prev)) {
        return prev
      }
      return almacenesFiltrados[0]?.id ?? almacenes[0]?.id
    })
  }, [almacenes, almacenesFiltrados])

  const filteredProducts = useMemo(() => {
    const term = filterTerm.trim().toLowerCase()

    return productos.filter((producto) => {
      const matchesCategory = filterCategoryId === 'all' || producto.categoriaId === filterCategoryId
      const isActive = producto.activo !== false
      const matchesStatus = filterStatus === 'all' || (filterStatus === 'activo' ? isActive : !isActive)

      const productZonaId = resolveZonaIdFromProducto(producto, almacenesById)

      const matchesZona = filterZonaId === 'all' || productZonaId === filterZonaId
      const matchesSearch = !term || [producto.nombre, producto.marca, getCategoriaNombre(producto)]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term)

      return matchesCategory && matchesStatus && matchesZona && matchesSearch
    })
  }, [productos, filterCategoryId, filterStatus, filterTerm, filterZonaId, almacenesById])

  const getAlmacenDisplayName = (producto: Producto) => {
    if (typeof producto.almacenId !== 'number') {
      return 'Sin almacén'
    }
    return almacenesById.get(producto.almacenId)?.nombre || `Almacén #${producto.almacenId}`
  }

  const getZonaDisplayName = (producto: Producto) => {
    const resolvedZonaId = resolveZonaIdFromProducto(producto, almacenesById)

    if (typeof resolvedZonaId !== 'number') {
      return 'Sin zona'
    }

    return zonasById.get(resolvedZonaId)?.nombre || `Zona #${resolvedZonaId}`
  }

  const lowOrCriticalCount = useMemo(
    () => productos.filter((producto) => getStockState(producto) !== 'ok').length,
    [productos],
  )

  const outOfStockCount = useMemo(
    () => productos.filter((producto) => getStockState(producto) === 'out').length,
    [productos],
  )

  const activeCount = useMemo(
    () => productos.filter((producto) => producto.activo !== false).length,
    [productos],
  )

  const pagedProducts = useMemo(() => {
    const start = (page - 1) * PER_PAGE
    return filteredProducts.slice(start, start + PER_PAGE)
  }, [filteredProducts, page])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PER_PAGE))

  useEffect(() => {
    if (page > totalPages) {
      setPage(1)
    }
  }, [page, totalPages])

  const canSubmit = useMemo(
    () => Boolean(
      nombre.trim() &&
      descripcion.trim() &&
      categoriaId &&
      Number(precio) > 0 &&
      Number(stock) >= 0 &&
      Number(stockMinimo) >= 0 &&
      almacenId,
    ),
    [nombre, descripcion, categoriaId, precio, stock, stockMinimo, almacenId],
  )

  async function loadProductos() {
    const data = await ProductosService.getProductos()
    setProductos(data || [])
  }

  function resetForm(closePanel = true) {
    setEditingProducto(null)
    setNombre('')
    setMarca('')
    setDescripcion('')
    setPresentacion('')
    setUnidad('unidad')
    setPrecio('0')
    setDescuento('0')
    setStock('0')
    setStockMinimo('0')
    setCategoriaId(categorias?.[0]?.id)

    const defaultZonaId = zonas?.[0]?.id
    setZonaId(defaultZonaId)
    const firstAlmacen = almacenes.find((almacen) => !defaultZonaId || getAlmacenZonaId(almacen) === defaultZonaId)
    setAlmacenId(firstAlmacen?.id ?? almacenes?.[0]?.id)

    setImagenFile(null)
    setImagePreview(null)
    setError(null)
    setMessage(null)

    if (closePanel) {
      setPanelMode('closed')
    }
  }

  function openCreatePanel() {
    resetForm(false)
    setPanelMode('new')
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setMessage(null)

    if (!canSubmit) {
      setError('Completa los campos obligatorios para guardar el producto.')
      return
    }

    try {
      setLoading(true)
      let imagenUrl = editingProducto?.imagen || editingProducto?.imagenUrl

      if (imagenFile) {
        imagenUrl = await ProductosService.subirImagen(imagenFile)
      }

      const payload: Omit<Producto, 'id'> = {
        nombre: nombre.trim(),
        marca: marca.trim() || undefined,
        descripcion: descripcion.trim(),
        presentacion: presentacion.trim() || undefined,
        unidad: unidad.trim() || undefined,
        precio: Number(precio),
        descuentoPorcentaje: Number(descuento) || undefined,
        imagenUrl,
        categoriaId: categoriaId!,
        stock: Number(stock),
        stockMinimo: Number(stockMinimo),
        almacenId,
        zonaId,
        activo: true,
      }

      if (editingProducto) {
        await ProductosService.actualizarProducto(editingProducto.id, payload)
        setMessage('Producto actualizado correctamente.')
      } else {
        await ProductosService.crearProducto(payload)
        setMessage('Producto creado correctamente.')
      }

      await loadProductos()
      resetForm(true)

      if (onCreated) {
        onCreated()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar el producto.')
    } finally {
      setLoading(false)
    }
  }

  function handleEdit(producto: Producto) {
    setEditingProducto(producto)
    setPanelMode('edit')

    setNombre(producto.nombre || '')
    setMarca(producto.marca || '')
    setDescripcion(producto.descripcion || '')
    setPresentacion(producto.presentacion || '')
    setUnidad(producto.unidad || 'unidad')
    setPrecio(String(producto.precio ?? 0))
    setDescuento(String(producto.descuentoPorcentaje ?? producto.descuento ?? 0))
    setStock(String(producto.stock ?? 0))
    setStockMinimo(String(producto.stockMinimo ?? 0))
    setCategoriaId(producto.categoriaId)
    setZonaId(producto.zonaId)
    setAlmacenId(producto.almacenId)
    setImagenFile(null)
    setImagePreview(producto.imagen || producto.imagenUrl || null)

    setMessage(null)
    setError(null)
  }

  async function handleDelete(producto: Producto) {
    if (!window.confirm(`¿Eliminar producto ${producto.nombre}? Esta acción no se puede deshacer.`)) {
      return
    }

    try {
      setLoading(true)
      await ProductosService.eliminarProducto(producto.id)
      setMessage(`Producto ${producto.nombre} eliminado.`)
      await loadProductos()
      if (onCreated) {
        onCreated()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el producto.')
    } finally {
      setLoading(false)
    }
  }

  const categoryOptions = [{ id: 'all' as const, nombre: 'Todas' }, ...categorias]

  return (
    <section className="product-catalog">
      {(error || message) && (
        <div className={`alert ${error ? 'alert-danger' : 'alert-success'} mb-0`} role="alert">
          {error || message}
        </div>
      )}

      <div className="product-catalog__kpi-grid">
        <article className="product-catalog__kpi product-catalog__kpi--products">
          <div className="product-catalog__kpi-icon">
            <IBox s={16} />
          </div>
          <div>
            <span>Total productos</span>
            <strong>{productos.length}</strong>
          </div>
        </article>

        <article className="product-catalog__kpi product-catalog__kpi--active">
          <div className="product-catalog__kpi-icon">
            <ICheck s={14} />
          </div>
          <div>
            <span>Activos</span>
            <strong>{activeCount}</strong>
          </div>
        </article>

        <article className="product-catalog__kpi product-catalog__kpi--warning">
          <div className="product-catalog__kpi-icon">
            <IAlert s={14} />
          </div>
          <div>
            <span>Stock bajo o crítico</span>
            <strong>{lowOrCriticalCount}</strong>
          </div>
        </article>

        <article className="product-catalog__kpi product-catalog__kpi--danger">
          <div className="product-catalog__kpi-icon">
            <IX s={14} />
          </div>
          <div>
            <span>Sin stock</span>
            <strong>{outOfStockCount}</strong>
          </div>
        </article>
      </div>

      <section className="product-catalog__panel">
        <header className="product-catalog__panel-head">
          <div className="product-catalog__panel-title">
            <span className="product-catalog__panel-dot" />
            <h2>Catálogo de productos</h2>
          </div>

          <div className="product-catalog__panel-actions">
            <div className="btn-group" role="group" aria-label="Modo de vista">
              <button
                type="button"
                className={`btn btn-light product-catalog__view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Vista de tarjetas"
              >
                <IGrid s={14} />
              </button>
              <button
                type="button"
                className={`btn btn-light product-catalog__view-btn ${viewMode === 'table' ? 'is-active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Vista de tabla"
              >
                <IClipboard s={14} />
              </button>
            </div>

            <button type="button" className="btn btn-success product-catalog__new-btn" onClick={openCreatePanel}>
              <IPlus s={14} />
              <span>Nuevo producto</span>
            </button>
          </div>
        </header>

        <div className="product-catalog__filters">
          <label className="product-catalog__search">
            <ISearch s={16} />
            <input
              type="search"
              value={filterTerm}
              onChange={(event) => setFilterTerm(event.target.value)}
              placeholder="Buscar por nombre, marca o categoría"
            />
          </label>

          <select
            className="form-select product-catalog__select"
            value={filterCategoryId}
            onChange={(event) => setFilterCategoryId(event.target.value === 'all' ? 'all' : Number(event.target.value))}
          >
            {categoryOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.nombre}</option>
            ))}
          </select>

          <select
            className="form-select product-catalog__select"
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value as 'all' | 'activo' | 'inactivo')}
          >
            <option value="all">Todos</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </select>

          <select
            className="form-select product-catalog__select"
            value={filterZonaId}
            onChange={(event) => setFilterZonaId(event.target.value === 'all' ? 'all' : Number(event.target.value))}
          >
            <option value="all">Todas</option>
            {zonas.map((zona) => (
              <option key={zona.id} value={zona.id}>{zona.nombre}</option>
            ))}
          </select>
        </div>

        <p className="product-catalog__found">{filteredProducts.length} productos encontrados</p>

        {panelMode !== 'closed' && (
          <section className="product-catalog__form-card">
            <h3>{panelMode === 'edit' ? 'Editar producto' : 'Nuevo producto'}</h3>
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label htmlFor="producto-nombre" className="form-label">Nombre del producto *</label>
                <input id="producto-nombre" className="form-control" value={nombre} onChange={(event) => setNombre(event.target.value)} placeholder="Ej. Fertilizante Líquido 360" required />
              </div>
              <div className="col-md-6">
                <label htmlFor="producto-marca" className="form-label">Marca</label>
                <input id="producto-marca" className="form-control" value={marca} onChange={(event) => setMarca(event.target.value)} placeholder="Ej. AgroQuim" />
              </div>
              <div className="col-md-4">
                <label htmlFor="producto-categoria" className="form-label">Categoría *</label>
                <select id="producto-categoria" className="form-select" value={categoriaId} onChange={(event) => setCategoriaId(Number(event.target.value))}>
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="producto-precio" className="form-label">Precio (S/) *</label>
                <input id="producto-precio" type="number" className="form-control" value={precio} onChange={(event) => setPrecio(event.target.value)} min="0" step="0.01" placeholder="0.00" required />
              </div>
              <div className="col-md-4">
                <label htmlFor="producto-descuento" className="form-label">Descuento (%)</label>
                <input id="producto-descuento" type="number" className="form-control" value={descuento} onChange={(event) => setDescuento(event.target.value)} min="0" max="100" step="0.1" placeholder="0" />
              </div>
              <div className="col-md-4">
                <label htmlFor="producto-stock" className="form-label">Stock actual *</label>
                <input id="producto-stock" type="number" className="form-control" value={stock} onChange={(event) => setStock(event.target.value)} min="0" step="1" placeholder="0" required />
              </div>
              <div className="col-md-4">
                <label htmlFor="producto-stock-minimo" className="form-label">Stock mínimo *</label>
                <input id="producto-stock-minimo" type="number" className="form-control" value={stockMinimo} onChange={(event) => setStockMinimo(event.target.value)} min="0" step="1" placeholder="0" required />
              </div>
              <div className="col-md-4">
                <label htmlFor="producto-unidad" className="form-label">Unidad de medida</label>
                <input id="producto-unidad" className="form-control" value={unidad} onChange={(event) => setUnidad(event.target.value)} placeholder="Ej. kg, litro, unidad" />
              </div>
              <div className="col-md-6">
                <label htmlFor="producto-zona" className="form-label">Zona</label>
                <select id="producto-zona" className="form-select" value={zonaId ?? ''} onChange={(event) => setZonaId(Number(event.target.value) || undefined)}>
                  <option value="">Selecciona zona</option>
                  {zonas.map((zona) => (
                    <option key={zona.id} value={zona.id}>{zona.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="producto-almacen" className="form-label">Almacén *</label>
                <select id="producto-almacen" className="form-select" value={almacenId ?? ''} onChange={(event) => setAlmacenId(Number(event.target.value) || undefined)}>
                  <option value="">Selecciona almacén</option>
                  {almacenesFiltrados.map((almacen) => (
                    <option key={almacen.id} value={almacen.id}>{almacen.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="producto-presentacion" className="form-label">Presentación</label>
                <input id="producto-presentacion" className="form-control" value={presentacion} onChange={(event) => setPresentacion(event.target.value)} placeholder="Ej. Bolsa 25kg, Botella 1L" />
              </div>
              <div className="col-md-6">
                <label htmlFor="producto-imagen" className="form-label">Imagen del producto</label>
                <input id="producto-imagen" type="file" className="form-control" accept="image/*" onChange={(event) => setImagenFile(event.target.files?.[0] ?? null)} />
              </div>
              <div className="col-12">
                <label htmlFor="producto-descripcion" className="form-label">Descripción *</label>
                <textarea id="producto-descripcion" className="form-control" rows={3} value={descripcion} onChange={(event) => setDescripcion(event.target.value)} placeholder="Describe el producto, uso y características" required />
              </div>
              {imagePreview && (
                <div className="col-12">
                  <div className="product-catalog__preview">
                    <img src={imagePreview} alt="Vista previa" />
                  </div>
                </div>
              )}
              <div className="col-12 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => resetForm(true)}>Cancelar</button>
                <button type="submit" className="btn btn-success" disabled={loading || !canSubmit}>
                  {loading ? 'Guardando...' : panelMode === 'edit' ? 'Guardar cambios' : 'Crear producto'}
                </button>
              </div>
            </form>
          </section>
        )}

        {viewMode === 'table' ? (
          <>
            <div className="table-responsive product-catalog__table-wrap">
              <table className="table product-catalog__table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Descuento</th>
                    <th>Stock</th>
                    <th>Almacén</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={8}>
                        <div className="product-catalog__empty">No hay productos para el filtro seleccionado.</div>
                      </td>
                    </tr>
                  ) : (
                    pagedProducts.map((producto, index) => {
                      const discount = getDiscountPercent(producto)
                      const discountedPrice = getDiscountedPrice(producto)
                      const stockState = getStockState(producto)

                      return (
                        <tr key={producto.id}>
                          <td>
                            <div className="product-catalog__product-cell">
                              <img src={getProductImage(producto)} alt={producto.nombre} />
                              <div>
                                <strong>{producto.nombre}</strong>
                                <small>{getProductCode(producto, index)} · {producto.marca || 'Sin marca'}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="product-catalog__badge product-catalog__badge--normal">{getCategoriaNombre(producto)}</span>
                          </td>
                          <td>
                            <div className="product-catalog__price-cell">
                              {discount > 0 && <small>{formatCurrencyWithDecimals(Number(producto.precio || 0))}</small>}
                              <strong>{formatCurrencyWithDecimals(discountedPrice)}</strong>
                            </div>
                          </td>
                          <td>
                            {discount > 0 ? (
                              <span className="product-catalog__badge product-catalog__badge--warning">-{discount}%</span>
                            ) : (
                              <span className="product-catalog__dash">—</span>
                            )}
                          </td>
                          <td>
                            <div className="product-catalog__stock-cell">
                              <strong>{Number(producto.stock || 0)}</strong>
                              <span className={`product-catalog__stock-bar product-catalog__stock-bar--${stockState}`} style={{ width: `${getStockProgress(producto)}%` }} />
                            </div>
                          </td>
                          <td>
                            <div className="product-catalog__warehouse-cell">
                              <strong>{getAlmacenDisplayName(producto)}</strong>
                              <small>{getZonaDisplayName(producto)}</small>
                            </div>
                          </td>
                          <td>
                            <span className={`product-catalog__badge ${producto.activo === false ? 'product-catalog__badge--inactive' : 'product-catalog__badge--active'}`}>
                              {producto.activo === false ? 'Inactivo' : 'Activo'}
                            </span>
                          </td>
                          <td>
                            <div className="product-catalog__actions">
                              <button type="button" className="product-catalog__action-btn product-catalog__action-btn--edit" onClick={() => handleEdit(producto)} title="Editar">
                                <IEdit s={13} />
                              </button>
                              <button type="button" className="product-catalog__action-btn product-catalog__action-btn--delete" onClick={() => handleDelete(producto)} title="Eliminar">
                                <ITrash s={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            <footer className="product-catalog__pagination">
              <span>
                {filteredProducts.length === 0 ? 0 : (page - 1) * PER_PAGE + 1}
                -{Math.min(page * PER_PAGE, filteredProducts.length)} de {filteredProducts.length} registros
              </span>
              <div className="product-catalog__pagination-controls">
                <button type="button" className="btn btn-light" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Anterior</button>
                <span className="product-catalog__page-pill">{page}</span>
                <button type="button" className="btn btn-light" disabled={page === totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>Siguiente</button>
              </div>
            </footer>
          </>
        ) : (
          <div className="product-catalog__grid">
            {pagedProducts.map((producto, index) => (
              <article key={producto.id} className="product-catalog__card">
                <img src={getProductImage(producto)} alt={producto.nombre} className="product-catalog__card-image" />
                <div className="product-catalog__card-body">
                  <small>{getProductCode(producto, index)}</small>
                  <h3>{producto.nombre}</h3>
                  <p>{getCategoriaNombre(producto)}</p>
                  <strong>{formatCurrencyWithDecimals(getDiscountedPrice(producto))}</strong>
                  <div className="product-catalog__actions">
                    <button type="button" className="product-catalog__action-btn product-catalog__action-btn--edit" onClick={() => handleEdit(producto)} title="Editar">
                      <IEdit s={13} />
                    </button>
                    <button type="button" className="product-catalog__action-btn product-catalog__action-btn--delete" onClick={() => handleDelete(producto)} title="Eliminar">
                      <ITrash s={13} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}
