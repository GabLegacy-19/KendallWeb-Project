import { useEffect, useMemo, useState } from 'react'
import { ProductosService } from '../../api'
import type { Categoria, Producto } from '../../api'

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

    loadCategorias()
  }, [])

  useEffect(() => {
    if (!imagenFile) {
      setImagePreview(null)
      return
    }

    const objectUrl = URL.createObjectURL(imagenFile)
    setImagePreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imagenFile])

  const canSubmit = useMemo(
    () => Boolean(nombre.trim() && descripcion.trim() && categoriaId && Number(precio) > 0 && Number(stock) >= 0 && imagenFile),
    [nombre, descripcion, categoriaId, precio, stock, imagenFile],
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setMessage(null)

    if (!canSubmit) {
      setError('Completa los campos obligatorios y selecciona una imagen.')
      return
    }

    if (!imagenFile) {
      setError('Necesitas seleccionar una imagen para el producto.')
      return
    }

    try {
      setLoading(true)
      const imagenUrl = await ProductosService.subirImagen(imagenFile)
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

      await ProductosService.crearProducto(payload)
      setMessage('Producto creado correctamente.')
      setNombre('')
      setMarca('')
      setDescripcion('')
      setPresentacion('')
      setUnidad('unidad')
      setPrecio('0')
      setDescuento('0')
      setStock('0')
      setImagenFile(null)
      setCategoriaId(categorias?.[0]?.id)
      if (onCreated) {
        onCreated()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el producto.')
      console.error('Crear producto error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section style={{ padding: '24px', maxWidth: 980, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <p style={{ color: '#6b7280', marginBottom: 8 }}>Alta de producto</p>
        <h1 style={{ margin: 0, fontSize: '2rem' }}>Crear nuevo producto</h1>
        <p style={{ marginTop: 12, color: '#4b5563' }}>
          Carga la imagen al backend y usa la URL devuelta para crear el registro en el catálogo.
        </p>
      </div>

      {(error || message) && (
        <div
          style={{
            marginBottom: 20,
            padding: '14px 18px',
            borderRadius: 12,
            backgroundColor: error ? '#fee2e2' : '#d1fae5',
            color: error ? '#b91c1c' : '#065f46',
          }}
        >
          {error || message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 18 }}>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr' }}>
          <label style={{ display: 'grid', gap: 8 }}>
            <span>Nombre</span>
            <input
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              required
              placeholder="Nombre del producto"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
            />
          </label>

          <label style={{ display: 'grid', gap: 8 }}>
            <span>Marca</span>
            <input
              value={marca}
              onChange={(event) => setMarca(event.target.value)}
              placeholder="Marca opcional"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
            />
          </label>
        </div>

        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr' }}>
          <label style={{ display: 'grid', gap: 8 }}>
            <span>Categoría</span>
            <select
              value={categoriaId}
              onChange={(event) => setCategoriaId(Number(event.target.value))}
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
            >
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: 8 }}>
            <span>Precio</span>
            <input
              type="number"
              value={precio}
              onChange={(event) => setPrecio(event.target.value)}
              min="0"
              step="0.01"
              required
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
            />
          </label>
        </div>

        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr 1fr' }}>
          <label style={{ display: 'grid', gap: 8 }}>
            <span>Descuento %</span>
            <input
              type="number"
              value={descuento}
              onChange={(event) => setDescuento(event.target.value)}
              min="0"
              max="100"
              step="0.1"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
            />
          </label>

          <label style={{ display: 'grid', gap: 8 }}>
            <span>Stock</span>
            <input
              type="number"
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              min="0"
              step="1"
              required
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
            />
          </label>

          <label style={{ display: 'grid', gap: 8 }}>
            <span>Unidad</span>
            <input
              value={unidad}
              onChange={(event) => setUnidad(event.target.value)}
              placeholder="unidad"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
            />
          </label>
        </div>

        <label style={{ display: 'grid', gap: 8 }}>
          <span>Presentación</span>
          <input
            value={presentacion}
            onChange={(event) => setPresentacion(event.target.value)}
            placeholder="Ej. 1 kg, 500 ml"
            style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db' }}
          />
        </label>

        <label style={{ display: 'grid', gap: 8 }}>
          <span>Descripción</span>
          <textarea
            value={descripcion}
            onChange={(event) => setDescripcion(event.target.value)}
            required
            rows={5}
            placeholder="Describe el producto"
            style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #d1d5db', resize: 'vertical' }}
          />
        </label>

        <label style={{ display: 'grid', gap: 8 }}>
          <span>Imagen</span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setImagenFile(event.target.files?.[0] ?? null)}
            required
          />
        </label>

        {imagePreview ? (
          <div style={{ display: 'grid', gap: 10 }}>
            <span>Vista previa</span>
            <img
              src={imagePreview}
              alt="Vista previa de producto"
              style={{ width: '240px', maxWidth: '100%', borderRadius: 14, objectFit: 'cover' }}
            />
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading || !canSubmit}
          style={{
            alignSelf: 'start',
            padding: '14px 22px',
            borderRadius: 14,
            border: 'none',
            background: '#047857',
            color: 'white',
            fontWeight: 700,
            cursor: loading || !canSubmit ? 'not-allowed' : 'pointer',
            opacity: loading || !canSubmit ? 0.65 : 1,
          }}
        >
          {loading ? 'Creando producto...' : 'Crear producto'}
        </button>
      </form>
    </section>
  )
}
