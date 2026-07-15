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
  const [isSending, setIsSending] = useState(false)
  const chatRef = useRef<HTMLDivElement | null>(null)

  const visibleEmployees = assignedEmployees.filter((employee) =>
    `${employee.employeeName} ${employee.employeeEmail}`
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  )

  const activeEmployee =
    assignedEmployees.find((employee) => employee.employeeId === selectedEmployeeId) ?? assignedEmployees[0]

  useEffect(() => {
    if (!assignedEmployees.length) return
    if (!selectedEmployeeId || !assignedEmployees.some((employee) => employee.employeeId === selectedEmployeeId)) {
      onSelectEmployee?.(assignedEmployees[0].employeeId)
    }
  }, [assignedEmployees, onSelectEmployee, selectedEmployeeId])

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
    if (!input.trim() || !activeEmployee || isSending) return

    try {
      setIsSending(true)
      const maybePromise = onSend(input.trim())
      if (maybePromise instanceof Promise) await maybePromise
    } finally {
      setInput('')
      setIsSending(false)
    }
  }

  const chatMessages = activeEmployee?.messages?.length ? activeEmployee.messages : messages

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
                  <div className="vendor-contact__email">{employee.employeeEmail}</div>
                </div>
              </button>
            ))}
            {visibleEmployees.length === 0 && (
              <div className="vendor-no-results">No hay coincidencias</div>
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
                {activeEmployee ? activeEmployee.employeeEmail : ''}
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
                activeEmployee
                  ? `Escribe a ${activeEmployee.employeeName}...`
                  : 'Escribe tu mensaje...'
              }
              disabled={!activeEmployee || isSending}
            />
            <button type="submit" disabled={!activeEmployee || !input.trim() || isSending}>
              {isSending ? 'Enviando…' : 'Enviar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
