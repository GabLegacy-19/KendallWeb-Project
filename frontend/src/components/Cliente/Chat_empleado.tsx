import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import './Chat_empleado.css'
import type { AssignedEmployeeChat, ChatMessage } from '../../api/types'

type ChatEmpleadoProps = {
  messages: ChatMessage[]
  onSend: (text: string) => void | Promise<void>
  assignedEmployees?: AssignedEmployeeChat[]
  selectedEmployeeId?: string
  onSelectEmployee?: (employeeId: string) => void
}

export default function ChatEmpleado({
  messages,
  onSend,
  assignedEmployees = [],
  selectedEmployeeId,
  onSelectEmployee,
}: ChatEmpleadoProps) {
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('')
  const [viewMode, setViewMode] = useState<'active' | 'history'>('active')
  const [isSending, setIsSending] = useState(false)
  const chatRef = useRef<HTMLDivElement | null>(null)

  const closedStatuses = new Set(['ENTREGADO', 'CANCELADO'])
  const activeEmployees = assignedEmployees.filter((employee) => !closedStatuses.has(String(employee.pedidoEstado || '').toUpperCase()))
  const historyEmployees = assignedEmployees.filter((employee) => closedStatuses.has(String(employee.pedidoEstado || '').toUpperCase()))
  const scopedEmployees = viewMode === 'active' ? activeEmployees : historyEmployees

  const visibleEmployees = scopedEmployees.filter((employee) => {
    const normalizedFilter = filter.trim().toLowerCase()
    if (!normalizedFilter) {
      return true
    }

    const searchable = [
      employee.employeeName,
      employee.employeeEmail,
      employee.pedidoCodigo,
      employee.pedidoId,
      employee.pedidoEstado,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchable.includes(normalizedFilter)
  })

  const activeEmployee =
    visibleEmployees.find((employee) => employee.employeeId === selectedEmployeeId) ?? visibleEmployees[0]
  const isChatClosed = Boolean(activeEmployee && closedStatuses.has(String(activeEmployee.pedidoEstado || '').toUpperCase()))
  const statusLabel = String(activeEmployee?.pedidoEstado || '').toUpperCase() === 'ENTREGADO'
    ? 'Entregado'
    : String(activeEmployee?.pedidoEstado || '').toUpperCase() === 'CANCELADO'
      ? 'Cancelado'
      : 'Activo'

  useEffect(() => {
    if (!visibleEmployees.length) return
    if (!selectedEmployeeId || !visibleEmployees.some((employee) => employee.employeeId === selectedEmployeeId)) {
      onSelectEmployee?.(visibleEmployees[0].employeeId)
    }
  }, [onSelectEmployee, selectedEmployeeId, visibleEmployees])

  useEffect(() => {
    if (viewMode === 'active' && activeEmployees.length === 0 && historyEmployees.length > 0) {
      setViewMode('history')
      return
    }

    if (viewMode === 'history' && historyEmployees.length === 0 && activeEmployees.length > 0) {
      setViewMode('active')
    }
  }, [activeEmployees.length, historyEmployees.length, viewMode])

  useEffect(() => {
    const el = chatRef.current
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight
      })
    }
  }, [activeEmployee?.messages?.length, messages])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!input.trim() || !activeEmployee || isChatClosed || isSending) return

    try {
      setIsSending(true)
      const maybePromise = onSend(input.trim())
      if (maybePromise instanceof Promise) await maybePromise
    } finally {
      setInput('')
      setIsSending(false)
    }
  }

  const chatMessages = activeEmployee
    ? activeEmployee.messages?.length
      ? activeEmployee.messages
      : messages
    : []

  return (
    <div className="perfil-card perfil-card--chat vendor-chat-root">
      <div className="vendor-chat-grid">
        <div className="vendor-chat-sidebar">
          <div className="vendor-search">
            <input
              aria-label="Buscar empleado"
              placeholder="Buscar empleado o correo..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>

          <div className="vendor-contacts">
            <div className="vendor-contact-tabs">
              <button
                type="button"
                className={viewMode === 'active' ? 'vendor-contact-tab vendor-contact-tab--active' : 'vendor-contact-tab'}
                onClick={() => setViewMode('active')}
              >
                Activos ({activeEmployees.length})
              </button>
              <button
                type="button"
                className={viewMode === 'history' ? 'vendor-contact-tab vendor-contact-tab--active' : 'vendor-contact-tab'}
                onClick={() => setViewMode('history')}
              >
                Historial ({historyEmployees.length})
              </button>
            </div>

            {visibleEmployees.map((employee) => (
              <button
                key={employee.employeeId}
                type="button"
                className={
                  employee.employeeId === selectedEmployeeId
                    ? 'vendor-contact vendor-contact--active'
                    : 'vendor-contact'
                }
                onClick={() => onSelectEmployee?.(employee.employeeId)}
              >
                <div className="vendor-contact__meta">
                  <div className="vendor-contact__name">{employee.employeeName}</div>
                  <div className="vendor-contact__email">
                    {employee.pedidoCodigo || `Tracking #${employee.pedidoId ?? '-'}`}
                  </div>
                </div>
              </button>
            ))}
            {visibleEmployees.length === 0 && (
              <div className="vendor-no-results">
                {viewMode === 'active'
                  ? 'No hay chats activos para mostrar.'
                  : 'No hay chats historicos para mostrar.'}
              </div>
            )}
          </div>
        </div>

        <div className="vendor-chat-area">
          <header className="vendor-chat-header">
            <div className="vendor-avatar">
              {activeEmployee
                ? activeEmployee.employeeName
                    .split(' ')
                    .map((name) => name[0])
                    .slice(0, 2)
                    .join('')
                : 'ER'}
            </div>
            <div className="vendor-header-meta">
              <div className="vendor-name">
                {activeEmployee ? activeEmployee.employeeName : 'Empleado asignado'}
              </div>
              <div className="vendor-email">
                {activeEmployee
                  ? `${activeEmployee.pedidoCodigo || `Tracking #${activeEmployee.pedidoId ?? '-'}`} · ${statusLabel}`
                  : ''}
              </div>
            </div>
          </header>

          <div className="vendor-messages" ref={chatRef}>
            {chatMessages.length === 0 ? (
              <div className="vendor-empty">Sin mensajes todavía. Inicia la conversación.</div>
            ) : (
              chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`vendor-message ${
                    message.role === 'user' ? 'vendor-message--user' : 'vendor-message--vendor'
                  }`}
                >
                  <div className="vendor-message__text">{message.text}</div>
                  <div className="vendor-message__time">{message.timestamp}</div>
                </div>
              ))
            )}
          </div>

          <form className="vendor-send-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                !activeEmployee
                  ? 'Selecciona una sesion de chat...'
                  : isChatClosed
                    ? 'Sesion cerrada: este pedido ya fue entregado o cancelado.'
                    : `Escribe a ${activeEmployee.employeeName}...`
              }
              disabled={!activeEmployee || isChatClosed || isSending}
            />
            <button type="submit" disabled={!activeEmployee || isChatClosed || !input.trim() || isSending}>
              {isSending ? 'Enviando…' : 'Enviar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
