import { useEffect, useState } from 'react'
import './CrearEmpleado.css'
import { formatDate } from './adminData'
import { UsuariosService } from '../../api'
import type { Usuario } from '../../api'

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

export default function Solicitudes() {
  const [requests, setRequests] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadPendingRequests() {
      try {
        setLoading(true)
        const users = await UsuariosService.getUsuariosPorEstado('INACTIVO')
        setRequests(users || [])
        setError(null)
      } catch (err) {
        console.error('Error cargando solicitudes:', err)
        setError(err instanceof Error ? err.message : 'Error cargando solicitudes')
      } finally {
        setLoading(false)
      }
    }

    loadPendingRequests()
  }, [])

  const pendingRequests = requests.length

  const handleApprove = async (id: number) => {
    try {
      await UsuariosService.actualizarUsuario(id, { rolId: undefined, rol: 'EMPLEADO', estado: 'ACTIVO' })
      setRequests((current) => current.filter((user) => user.id !== id))
    } catch (err) {
      alert('Error aprobando solicitud: ' + (err instanceof Error ? err.message : 'error'))
    }
  }

  const handleReject = async (id: number) => {
    try {
      await UsuariosService.actualizarUsuario(id, { estado: 'INACTIVO' })
      setRequests((current) => current.filter((user) => user.id !== id))
    } catch (err) {
      alert('Error rechazando solicitud: ' + (err instanceof Error ? err.message : 'error'))
    }
  }

  return (
    <section className="admin-requests">
      <header className="admin-requests__hero">
        <div>
          <p className="admin-requests__eyebrow">Aprobaciones</p>
          <h1>Solicitudes de registro de empleados</h1>
          <p>Revisa y aprueba empleados que están registrados pero aún permanecen inactivos en el sistema.</p>
        </div>
        <div className="admin-requests__hero-card">
          <ClockIcon />
          <div>
            <strong>{pendingRequests}</strong>
            <span>pendientes</span>
          </div>
        </div>
      </header>

      <div className="admin-requests__summary">
        <article>
          <span>Pendientes</span>
          <strong>{pendingRequests}</strong>
        </article>
      </div>

      <div className="admin-requests__list">
        {loading ? (
          <p style={{ textAlign: 'center', padding: '20px' }}>Cargando solicitudes de empleados...</p>
        ) : error ? (
          <p style={{ textAlign: 'center', padding: '20px', color: 'red' }}>{error}</p>
        ) : requests.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '20px' }}>No hay solicitudes pendientes</p>
        ) : (
          requests.map((user) => (
            <article key={user.id} className="admin-requests__card">
              <div className="admin-requests__card-top">
                <div>
                  <p className="admin-requests__category">Empleado inactivo</p>
                  <h2>{`${user.nombres} ${user.apellidos}`}</h2>
                  <span>
                    {user.email} · {user.zona || 'N/A'}
                  </span>
                </div>
                <span className="admin-requests__badge admin-requests__badge--pending">{user.estado}</span>
              </div>

              <div className="admin-requests__meta">
                <div>
                  <span>Correo</span>
                  <strong>{user.email}</strong>
                </div>
                <div>
                  <span>Sede</span>
                  <strong>{user.zona || 'N/A'}</strong>
                </div>
                <div>
                  <span>Creado en</span>
                  <strong>{formatDate(user.creadoEn ?? new Date().toISOString())}</strong>
                </div>
              </div>

              <div className="admin-requests__actions">
                <button
                  type="button"
                  className="admin-requests__action admin-requests__action--send"
                  onClick={() => handleApprove(user.id)}
                >
                  <CheckIcon />
                  Aprobar
                </button>
                <button
                  type="button"
                  className="admin-requests__action admin-requests__action--receive"
                  onClick={() => handleReject(user.id)}
                >
                  <XIcon />
                  Rechazar
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
