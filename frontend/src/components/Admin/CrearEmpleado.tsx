import { useEffect, useState, type ReactNode } from 'react'
import './CrearEmpleado.css'
import { AdministracionService, UsuariosService } from '../../api'
import type { CrearUsuarioPayload } from '../../api'

const defaultForm = {
  nombres: '',
  apellidos: '',
  email: '',
  password: '',
  dni: '',
  telefono: '',
  direccion: '',
  zonaId: '',
  rolId: '',
}

interface InputGroupProps {
  label: string
  children: ReactNode
  className?: string
}

function InputGroup({ label, children, className }: InputGroupProps) {
  return (
    <label className={`admin-requests__field ${className ?? ''}`.trim()}>
      <span>{label}</span>
      {children}
    </label>
  )
}

export default function CrearEmpleado() {
  const [formValues, setFormValues] = useState(defaultForm)
  const [roles, setRoles] = useState<{ id: number; nombre: string }[]>([])
  const [zonas, setZonas] = useState<{ id: number; nombre: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    async function loadMetadata() {
      try {
        setLoading(true)
        const [rolesData, zonasData] = await Promise.all([
          AdministracionService.getRoles(),
          AdministracionService.getZonas(),
        ])
        setRoles(rolesData || [])
        setZonas(zonasData || [])
        setError(null)
      } catch (err) {
        console.error('Error cargando roles o zonas:', err)
        setError(err instanceof Error ? err.message : 'Error cargando datos')
      } finally {
        setLoading(false)
      }
    }

    loadMetadata()
  }, [])

  const handleChange = (field: keyof typeof defaultForm, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (!formValues.nombres || !formValues.apellidos || !formValues.email || !formValues.password) {
      setError('Completa los campos obligatorios: nombres, apellidos, email y contraseña.')
      return
    }
    if (!formValues.rolId) {
      setError('Selecciona un rol para el empleado.')
      return
    }
    if (!formValues.zonaId) {
      setError('Selecciona una zona para el empleado.')
      return
    }

    try {
      setSaving(true)
      const selectedRole = roles.find((role) => role.id === Number(formValues.rolId))
      const payload: CrearUsuarioPayload = {
        nombres: formValues.nombres,
        apellidos: formValues.apellidos,
        email: formValues.email,
        password: formValues.password,
        dni: formValues.dni,
        telefono: formValues.telefono,
        direccion: formValues.direccion,
        zonaId: Number(formValues.zonaId),
        rolId: Number(formValues.rolId),
        rol: selectedRole?.nombre ?? 'EMPLEADO',
        estado: 'ACTIVO',
      }
      await UsuariosService.crearUsuario(payload)
      setSuccess('Empleado creado correctamente.')
      setFormValues(defaultForm)
    } catch (err) {
      console.error('Error creando empleado:', err)
      setError(err instanceof Error ? err.message : 'Error creando empleado')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-requests">
      <header className="admin-requests__hero">
        <div>
          <p className="admin-requests__eyebrow">Crea un empleado</p>
          <h1>Registro directo de empleado</h1>
          <p>Registra un nuevo empleado desde el panel de administración con rol y zona asignados.</p>
        </div>
        <div className="admin-requests__hero-card">
          <div style={{ width: 28, height: 28, borderRadius: 12, background: '#1d4ed8', display: 'grid', placeItems: 'center', color: '#fff' }}>
            +
          </div>
          <div>
            <strong>Nuevo</strong>
            <span>empleado activo</span>
          </div>
        </div>
      </header>

      <form className="admin-requests__form" onSubmit={handleSubmit}>
        <div className="admin-requests__form-grid">
          <InputGroup label="Nombres">
            <input
              type="text"
              value={formValues.nombres}
              onChange={(event) => handleChange('nombres', event.target.value)}
              placeholder="María"
            />
          </InputGroup>

          <InputGroup label="Apellidos">
            <input
              type="text"
              value={formValues.apellidos}
              onChange={(event) => handleChange('apellidos', event.target.value)}
              placeholder="García"
            />
          </InputGroup>

          <InputGroup label="Email">
            <input
              type="email"
              value={formValues.email}
              onChange={(event) => handleChange('email', event.target.value)}
              placeholder="maria@example.com"
            />
          </InputGroup>

          <InputGroup label="Contraseña">
            <input
              type="password"
              value={formValues.password}
              onChange={(event) => handleChange('password', event.target.value)}
              placeholder="Mínimo 6 caracteres"
            />
          </InputGroup>

          <InputGroup label="DNI">
            <input
              type="text"
              value={formValues.dni}
              onChange={(event) => handleChange('dni', event.target.value)}
              placeholder="87654321"
            />
          </InputGroup>

          <InputGroup label="Teléfono">
            <input
              type="tel"
              value={formValues.telefono}
              onChange={(event) => handleChange('telefono', event.target.value)}
              placeholder="987654321"
            />
          </InputGroup>

          <InputGroup label="Dirección" className="admin-requests__form-wide">
            <input
              type="text"
              value={formValues.direccion}
              onChange={(event) => handleChange('direccion', event.target.value)}
              placeholder="Av. Principal 123"
            />
          </InputGroup>

          <InputGroup label="Zona">
            <select value={formValues.zonaId} onChange={(event) => handleChange('zonaId', event.target.value)}>
              <option value="">Selecciona una zona</option>
              {zonas.map((zona) => (
                <option key={zona.id} value={zona.id}>{zona.nombre}</option>
              ))}
            </select>
          </InputGroup>

          <InputGroup label="Rol">
            <select value={formValues.rolId} onChange={(event) => handleChange('rolId', event.target.value)}>
              <option value="">Selecciona un rol</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.nombre}</option>
              ))}
            </select>
          </InputGroup>
        </div>

        <div className="admin-requests__form-footer">
          <button type="submit" disabled={saving || loading}>
            {saving ? 'Guardando...' : 'Crear empleado'}
          </button>
        </div>

        {error && <p style={{ color: '#b91c1c', marginTop: 16 }}>{error}</p>}
        {success && <p style={{ color: '#166534', marginTop: 16 }}>{success}</p>}
      </form>
    </section>
  )
}
