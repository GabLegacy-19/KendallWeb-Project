import { useEffect, useMemo, useState } from 'react'
import { ProductosService } from '../../api'
import type { Categoria, Producto } from '../../api'
import './CrearProducto.css'

interface CrearProductoProps {
  onCreated?: () => void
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
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)
  const [imagenFile, setImagenFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [filterCategoryId, setFilterCategoryId] = useState<number | 'all'>('all')
  const [filterTerm, setFilterTerm] = useState('')
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadCategorias() {
      try {
        const data = await ProductosService.getCategorias()
        setCategorias(data || [])
        setCategoriaId(data?.[0]?.id)
      } catch (err) {
        console.error('Error cargando categorías:', err)
      }
    }

    async function loadProductos() {
      try {
        const data = await ProductosService.getProductos()
        setProductos(data || [])
      } catch (err) {
        console.error('Error cargando productos:', err)
      }
    }

    loadCategorias()
    loadProductos()
  }, [])

  useEffect(() => {
    if (!imagenFile) {
      return
    }

    const objectUrl = URL.createObjectURL(imagenFile)
    setImagePreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imagenFile])

  const filteredProducts = useMemo(() => {
    return productos.filter((producto) => {
      const matchesCategory = filterCategoryId === 'all' || producto.categoriaId === filterCategoryId
      const term = filterTerm.trim().toLowerCase()
      const matchesSearch = !term || producto.nombre.toLowerCase().includes(term)
      return matchesCategory && matchesSearch
    })
  }, [productos, filterCategoryId, filterTerm])

  const canSubmit = useMemo(
    () => Boolean(
      nombre.trim() && descripcion.trim() && categoriaId && Number(precio) > 0 && Number(stock) >= 0 && (imagenFile || editingProducto),
    ),
    [nombre, descripcion, categoriaId, precio, stock, imagenFile, editingProducto],
  )

  async function loadProductos() {
    try {
      const data = await ProductosService.getProductos()
      setProductos(data || [])
    } catch (err) {
      console.error('Error cargando productos:', err)
    }
  }

  async function resetForm() {
    setEditingProducto(null)
    setNombre('')
    setMarca('')
    setDescripcion('')
    setPresentacion('')
    setUnidad('unidad')
    setPrecio('0')
    setDescuento('0')
    setStock('0')
    setCategoriaId(categorias?.[0]?.id)
    setImagenFile(null)
    setImagePreview(null)
    setError(null)
    setMessage(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setMessage(null)

    if (!canSubmit) {
      setError('Completa los campos obligatorios y selecciona una imagen o conserva la existente.')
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
      resetForm()
      if (onCreated) {
        onCreated()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar el producto.')
      console.error('Crear/editar producto error:', err)
    } finally {
      setLoading(false)
    }
  }

  function handleEdit(producto: Producto) {
    setEditingProducto(producto)
    setNombre(producto.nombre || '')
    setMarca(producto.marca || '')
    setDescripcion(producto.descripcion || '')
    setPresentacion(producto.presentacion || '')
    setUnidad(producto.unidad || 'unidad')
    setPrecio(String(producto.precio ?? 0))
    setDescuento(String(producto.descuentoPorcentaje ?? producto.descuento ?? 0))
    setStock(String(producto.stock ?? 0))
    setCategoriaId(producto.categoriaId)
    setImagenFile(null)
    setImagePreview(producto.imagen || producto.imagenUrl || null)
    setMessage(null)
    setError(null)
  }

  async function handleDelete(producto: Producto) {
    if (!window.confirm(`¿Eliminar producto “${producto.nombre}”? Esta acción no se puede deshacer.`)) {
      return
    }

    try {
      setLoading(true)
      await ProductosService.eliminarProducto(producto.id)
      setMessage(`Producto "${producto.nombre}" eliminado.`)
      await loadProductos()
      if (onCreated) {
        onCreated()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el producto.')
      console.error('Eliminar producto error:', err)
    } finally {
      setLoading(false)
    }
  }

  const categoryOptions = [{ id: 'all' as const, nombre: 'Todos los tipos' }, ...categorias]

  return (
    <section className="product-manager">
      <div className="product-manager__hero">
        <div>
          <p className="product-manager__eyebrow">Catálogo de productos</p>
          <h1 className="product-manager__title">Crear, filtrar y editar productos</h1>
          <p className="product-manager__subtitle">
            Carga imágenes al backend, visualiza productos en carrusel y gestiona tu catálogo con estilo.
          </p>
        </div>
        <div className="product-manager__status">
          <span>{filteredProducts.length} producto{filteredProducts.length === 1 ? '' : 's'} visibles</span>
          {editingProducto ? <span className="product-manager__badge">Modo edición</span> : null}
        </div>
      </div>

      {(error || message) && (
        <div className={`product-manager__alert ${error ? 'product-manager__alert--error' : 'product-manager__alert--success'}`}>
          {error || message}
        </div>
      )}

      <div className="product-manager__top">
        <div className="product-manager__form-card">
          <div className="product-manager__form-header">
            <div>
              <p className="product-manager__form-eyebrow">Alta de producto</p>
              <h2>{editingProducto ? 'Editar producto' : 'Crear nuevo producto'}</h2>
            </div>
            {editingProducto ? (
              <button type="button" className="button button--ghost" onClick={resetForm}>
                Cancelar edición
              </button>
            ) : null}
          </div>

          <form onSubmit={handleSubmit} className="product-manager__form">
            <div className="field-grid">
              <label>
                <span>Nombre</span>
                <input
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  required
                  placeholder="Nombre del producto"
                />
              </label>
              <label>
                <span>Marca</span>
                <input
                  value={marca}
                  onChange={(event) => setMarca(event.target.value)}
                  placeholder="Marca opcional"
                />
              </label>
            </div>

            <div className="field-grid">
              <label>
                <span>Categoría</span>
                <select value={categoriaId} onChange={(event) => setCategoriaId(Number(event.target.value))}>
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Precio</span>
                <input
                  type="number"
                  value={precio}
                  onChange={(event) => setPrecio(event.target.value)}
                  min="0"
                  step="0.01"
                  required
                />
              </label>
            </div>

            <div className="field-grid field-grid--three">
              <label>
                <span>Descuento %</span>
                <input
                  type="number"
                  value={descuento}
                  onChange={(event) => setDescuento(event.target.value)}
                  min="0"
                  max="100"
                  step="0.1"
                />
              </label>
              <label>
                <span>Stock</span>
                <input
                  type="number"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  min="0"
                  step="1"
                  required
                />
              </label>
              <label>
                <span>Unidad</span>
                <input
                  value={unidad}
                  onChange={(event) => setUnidad(event.target.value)}
                  placeholder="unidad"
                />
              </label>
            </div>

            <label>
              <span>Presentación</span>
              <input
                value={presentacion}
                onChange={(event) => setPresentacion(event.target.value)}
                placeholder="Ej. 1 kg, 500 ml"
              />
            </label>

            <label>
              <span>Descripción</span>
              <textarea
                value={descripcion}
                onChange={(event) => setDescripcion(event.target.value)}
                required
                rows={5}
                placeholder="Describe el producto"
              />
            </label>

            <label>
              <span>Imagen</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setImagenFile(event.target.files?.[0] ?? null)}
              />
            </label>

            {imagePreview ? (
              <div className="product-manager__preview">
                <span>Vista previa</span>
                <img src={imagePreview} alt="Vista previa de producto" />
              </div>
            ) : null}

            <div className="product-manager__actions">
              <button type="submit" className="button button--primary" disabled={loading || !canSubmit}>
                {loading ? 'Guardando...' : editingProducto ? 'Guardar cambios' : 'Crear producto'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="product-manager__separator" />

      <div className="product-manager__panel">
        <div className="product-manager__filter-bar">
          <label>
            <span>Filtrar por tipo</span>
            <select value={filterCategoryId} onChange={(event) => setFilterCategoryId(event.target.value === 'all' ? 'all' : Number(event.target.value))}>
              {categoryOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Buscar</span>
            <input
              type="search"
              value={filterTerm}
              onChange={(event) => setFilterTerm(event.target.value)}
              placeholder="Buscar por nombre"
            />
          </label>
        </div>

        <div className="product-manager__list-header">
          <h2>Productos</h2>
          <span className="product-manager__list-count">{filteredProducts.length} productos</span>
        </div>

        <div className="product-list">
          {filteredProducts.length === 0 ? (
            <div className="product-list__empty">No hay productos con este filtro.</div>
          ) : (
            filteredProducts.map((producto) => {
              const categoriaNombre = typeof producto.categoria === 'string'
                ? producto.categoria
                : producto.categoria?.nombre || 'Sin categoría'

              return (
                <article key={producto.id} className="product-card product-list__item">
                  <div className="product-card__media">
                    <img
                      src={producto.imagen || producto.imagenUrl || 'https://via.placeholder.com/320x180?text=Sin+imagen'}
                      alt={producto.nombre}
                    />
                  </div>
                  <div className="product-card__content">
                    <div className="product-card__title-row">
                      <p className="product-card__category">{categoriaNombre}</p>
                      <span className="product-card__price">${producto.precio?.toFixed(2)}</span>
                    </div>
                    <h3>{producto.nombre}</h3>
                    <p className="product-card__description">{producto.descripcion}</p>
                    <div className="product-card__meta">
                      <span>{producto.stock ?? 0} en stock</span>
                    </div>
                  </div>
                  <div className="product-card__actions">
                    <button type="button" className="button button--ghost" onClick={() => handleEdit(producto)}>
                      Editar
                    </button>
                    <button type="button" className="button button--danger" onClick={() => handleDelete(producto)}>
                      Eliminar
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}
