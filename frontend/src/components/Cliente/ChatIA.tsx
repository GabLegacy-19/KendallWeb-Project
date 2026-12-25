import { useState } from 'react'
import type { FormEvent } from 'react'
import './ChatIA.css'
import type { ChatMessage } from '../../api/types'

type ChatIAProps = {
  messages: ChatMessage[]
  onSend: (text: string) => Promise<void>
  onBackToCatalog: () => void
}

const capabilities = [
  { icon: 'bi bi-capsule', text: 'Recomendar fertilizantes según tu cultivo' },
  { icon: 'bi bi-bug', text: 'Diagnosticar plagas y enfermedades' },
  { icon: 'bi bi-droplet', text: 'Orientar sobre dosis y frecuencias' },
  { icon: 'bi bi-shuffle', text: 'Sugerir combinaciones de productos' },
  { icon: 'bi bi-cloud-sun', text: 'Adaptar consejos al clima y zona' },
]

const importantNotes = [
  'KENDAI no guarda el historial de conversaciones.',
  'Las recomendaciones son orientativas — siempre consulta la etiqueta del producto.',
  'Para pedidos y precios, contacta a un asesor Kendall.',
]

export default function ChatIA({ messages, onSend, onBackToCatalog }: ChatIAProps) {
  const [input, setInput] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!input.trim() || submitting) {
      return
    }

    setSubmitting(true)
    await onSend(input.trim())
    setInput('')
    setSubmitting(false)
  }

  return (
    <main className="client-shell client-main-single">
      <section className="client-section-panel ia-container">
        {/* Sidebar */}
        <aside className="ia-sidebar">
          <div className="ia-header-card">
            <div className="ia-icon-header">
              <i className="bi bi-robot"></i>
            </div>
            <h2>KENDAI</h2>
            <p>Asistente agrícola inteligente</p>
            <div className="ia-status">
              <span>En línea ahora</span>
            </div>
          </div>

          <div className="ia-capabilities">
            <h3>
              <i className="bi bi-question-circle"></i>
              ¿Qué puede hacer KENDAI?
            </h3>
            <ul className="ia-capabilities-list">
              {capabilities.map((cap, index) => (
                <li key={index} title={cap.text}>
                  <i className={cap.icon}></i>
                  <span>{cap.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ia-important-notes">
            <h4>
              <i className="bi bi-exclamation-triangle-fill"></i>
              Notas importantes
            </h4>
            <ul className="ia-notes-list">
              {importantNotes.map((note, index) => (
                <li key={index}>{note}</li>
              ))}
            </ul>
          </div>

          <div className="ia-sidebar-actions">
            <button type="button" className="ia-btn-download" title="Descargar conversación">
              <i className="bi bi-download"></i>
              <span>Descargar conversación</span>
            </button>
            <button type="button" className="ia-btn-clear" title="Limpiar chat">
              <i className="bi bi-trash3"></i>
              <span>Limpiar chat</span>
            </button>
          </div>
        </aside>

        {/* Main Chat Area */}
        <div className="ia-main">
          <div className="ia-chat-container">
            <div className="ia-chat-header">
              <h2>Chat con KENDAI</h2>
              <div className="ia-chat-header-badge">
                <i className="bi bi-circle-fill"></i>
                <span>Activo</span>
              </div>
            </div>

            <div className="ia-chat-box">
              {messages.length === 0 ? (
                <div className="ia-empty-state">
                  <div className="ia-empty-state-icon">
                    <i className="bi bi-chat-dots"></i>
                  </div>
                  <p className="ia-empty-state-title">Bienvenido a KENDAI</p>
                  <p className="ia-empty-state-subtitle">Comienza a hacer preguntas sobre productos, cultivos o recomendaciones.</p>
                </div>
              ) : (
                messages.map((message) => (
                  <article key={message.id} className={`ia-chat-bubble ${message.role}`}>
                    <div className="ia-bubble-content">
                      {message.role === 'assistant' && message.aiRecommendations?.length ? (
                        <>
                          <p>{message.aiResumen ?? message.text}</p>
                          <div className="ia-recommendations">
                            {message.aiRecommendations.map((item, index) => (
                              <div key={index} className="ia-recommendation-card">
                                <div className="ia-recommendation-card-header">
                                  <i className="bi bi-star-fill"></i>
                                  <h3>{item.nombre}</h3>
                                </div>
                                <p><strong>Marca:</strong> {item.marca}</p>
                                <p><strong>Descripción:</strong> {item.descripcion}</p>
                                <p className="price"><i className="bi bi-tag"></i> {item.precio}</p>
                                <p><strong>Por qué:</strong> {item.razon}</p>
                                <p><strong>Asesoramiento:</strong> {item.asesoramiento}</p>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <p>{message.text}</p>
                      )}
                      <span>{message.timestamp}</span>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="ia-input-area">
              <form className="ia-chat-form" onSubmit={handleSubmit}>
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Escribe tu consulta para la IA..."
                  disabled={submitting}
                />
                <button type="submit" disabled={submitting}>
                  <i className="bi bi-send"></i>
                  {submitting ? 'Enviando...' : 'Enviar'}
                </button>
              </form>
            </div>
          </div>

          <button type="button" className="ia-back" onClick={onBackToCatalog} disabled={submitting}>
            <i className="bi bi-arrow-left"></i>
            Volver al catálogo
          </button>
        </div>
      </section>
    </main>
  )
}
