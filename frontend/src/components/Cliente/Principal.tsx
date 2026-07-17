import { useEffect, useMemo, useState } from 'react'
import ChatIA from './ChatIA'
import Navbar from './Navbar'
import Perfil from './Perfil'
import Carrito from './Carrito'
import ProductGrid from './ProductGrid'
import './Principal.css'
import './Carrito.css'
import './SeccionPago.css'
import './Perfil.css'
import SeccionPago from './SeccionPago'
import type { AssignedEmployeeChat, CartItem, ChatMessage, ClientSection, Product, PurchaseReceipt } from '../../api/types'
import type { Usuario } from '../../api/types'
import { ProductosService, PedidosService, AuthService, AiService, ChatService } from '../../api'
import type { HistoryOrder } from './Historal_pedido'

type PrincipalProps = {
  variant?: 'cliente' | 'guest'
  onLogout?: () => void
}

function nextId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

function buildReceiptStamp() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const randomDigits = String(Math.floor(Math.random() * 9000) + 1000)

  return `${year}${month}${day}-${randomDigits}`
}

function formatReceiptDate() {
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date())
}

function getCategoriaNombre(categoria: { nombre: string } | string | undefined) {
  return typeof categoria === 'string' ? categoria : categoria?.nombre
}

function ReceiptPanel({
  receipt,
  onGoTracking,
  onGoCatalog,
}: {
  receipt: PurchaseReceipt | null
  onGoTracking: () => void
  onGoCatalog: () => void
}) {
  if (!receipt) {
    return (
      <section className="client-section-panel receipt-panel">
        <header className="client-section-header">
          <h2>Recibo de compra</h2>
          <p>No hay un recibo disponible todavía. Realiza una compra para generar uno.</p>
        </header>

        <div className="receipt-empty-state">
          <button type="button" className="btn-primary" onClick={onGoCatalog}>
            Ir al catálogo
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="client-section-panel receipt-panel">
      <header className="client-section-header receipt-header">
        <div>
          <h2>Recibo de compra</h2>
          <p>Tu pedido fue registrado correctamente y está vinculado al backend.</p>
        </div>
        <span className="receipt-status">Pago aprobado</span>
      </header>

      <div className="receipt-card">
        <div className="receipt-card__top">
          <div>
            <span className="receipt-label">Recibo N°</span>
            <strong>{receipt.receiptId}</strong>
          </div>
          <div>
            <span className="receipt-label">Pedido N°</span>
            <strong>{receipt.orderId}</strong>
          </div>
          <div>
            <span className="receipt-label">Fecha</span>
            <strong>{receipt.purchaseDate}</strong>
          </div>
        </div>

        <div className="receipt-grid">
          <article>
            <span className="receipt-label">Cliente</span>
            <strong>{receipt.customerName}</strong>
          </article>
          <article>
            <span className="receipt-label">Método de pago</span>
            <strong>{receipt.paymentMethod}</strong>
          </article>
          <article>
            <span className="receipt-label">Monto total</span>
            <strong>S/ {receipt.total.toFixed(2)}</strong>
          </article>
        </div>

        <div className="receipt-items">
          <h3>Productos incluidos</h3>
          {receipt.items.map((item) => (
            <div key={item.productId} className="receipt-item-row">
              <div>
                <strong>{item.productName}</strong>
                <span>Cantidad: {item.quantity}</span>
              </div>
              <strong>S/ {item.lineTotal.toFixed(2)}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="receipt-actions">
        <button type="button" className="ghost" onClick={onGoCatalog}>
          Volver al catálogo
        </button>
        <button type="button" onClick={onGoTracking}>
          Ver rastreo del pedido
        </button>
      </div>
    </section>
  )
}

export default function Principal({ variant = 'cliente', onLogout }: PrincipalProps) {
  const closedChatStatuses = new Set(['ENTREGADO', 'CANCELADO'])
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilters, setActiveFilters] = useState<string[]>([])
  const [currentSection, setCurrentSection] = useState<ClientSection>('catalogo')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [currentOrderId, setCurrentOrderId] = useState<string | number | null>(null)
  const [currentPedidoId, setCurrentPedidoId] = useState<number | null>(null)
  const [currentReceipt, setCurrentReceipt] = useState<PurchaseReceipt | null>(null)
  const [vendorMessages, setVendorMessages] = useState<ChatMessage[]>([])
  const [assignedEmployeeChats, setAssignedEmployeeChats] = useState<AssignedEmployeeChat[]>([])
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('regional-default')
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([
    {
      id: 'ai-1',
      role: 'assistant',
      text: 'Bienvenido a Kendall IA. Pregunta lo que necesites sobre productos, cultivos o recomendaciones.',
      timestamp: 'Ahora',
    },
  ])
  const [products, setProducts] = useState<Product[]>([])
  const [orderHistory, setOrderHistory] = useState<HistoryOrder[]>([])
  const [categories, setCategories] = useState<string[]>(['Todos', 'Ofertas'])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<Usuario | null>(AuthService.getUsuario())

  // Cargar productos del backend
  useEffect(() => {
    let isMounted = true
    let refreshTimer: number | undefined

    async function loadData() {
      try {
        setLoading(true)
        const [productosData, pedidosData, categoriasData] = await Promise.all([
          ProductosService.getProductos(),
          variant !== 'guest' ? PedidosService.getMisPedidos() : Promise.resolve([]),
          ProductosService.getCategorias(),
        ])

        const apiCategories = ['Todos', ...categoriasData.map((categoria) => categoria.nombre), 'Ofertas']
        setCategories(Array.from(new Set(apiCategories)))

        // Convertir productos del backend al formato esperado
        const productsFormatted: Product[] = productosData.map((p) => {
          const categoriaNombre = getCategoriaNombre(p.categoria)

          return {
            id: String(p.id),
            name: p.nombre,
            brand: categoriaNombre || 'Kendall',
            category: categoriaNombre || 'General',
            price: p.precio,
            originalPrice: p.precioOriginal,
            discount: p.descuento,
            rating: 4.5,
            reviewCount: 0,
            image: p.imagen || 'https://images.unsplash.com/photo-1648712789651-67268f1bb4bd?auto=format&fit=crop&w=900&q=80',
            crops: [],
            inStock: p.stock > 0,
            lowStock: p.stock < 10,
            unit: 'Por unidad',
          }
        })

        if (!isMounted) {
          return
        }

        setProducts(productsFormatted)
        setOrderHistory(pedidosData as HistoryOrder[])

        if (pedidosData.length > 0) {
          const activeOrder = [...pedidosData].find((pedido) => !['ENTREGADO', 'CANCELADO', 'SOLICITUD_CANCELACION'].includes(String(pedido.estado || 'PENDIENTE').toUpperCase())) ?? pedidosData[0]
          setCurrentOrderId(activeOrder.codigo || activeOrder.id)
        }
        setError(null)
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Error cargando datos')
          console.error('Error loading data:', err)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    async function refreshOrders() {
      if (variant === 'guest') {
        return
      }

      try {
        const pedidosData = await PedidosService.getMisPedidos()
        if (isMounted) {
          setOrderHistory(pedidosData as HistoryOrder[])
          if (pedidosData.length > 0 && currentOrderId == null) {
            const activeOrder = [...pedidosData].find((pedido) => !['ENTREGADO', 'CANCELADO', 'SOLICITUD_CANCELACION'].includes(String(pedido.estado || 'PENDIENTE').toUpperCase())) ?? pedidosData[0]
            setCurrentOrderId(activeOrder.codigo || activeOrder.id)
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'No se pudo actualizar el historial de pedidos')
        }
      }
    }

    loadData()
    if (variant !== 'guest') {
      refreshTimer = window.setInterval(refreshOrders, 5000)
    }
    setUsuario(AuthService.getUsuario())

    return () => {
      isMounted = false
      if (refreshTimer) {
        window.clearInterval(refreshTimer)
      }
    }
  }, [currentOrderId, variant])

  useEffect(() => {
    if (!usuario || variant === 'guest') {
      return
    }

    let refreshTimer: number | undefined

    async function syncVendorMessages() {
      try {
        const threads = await ChatService.listarThreads()
        const realThreads = threads.filter((thread) => thread.empleadoId != null)
        const nextAssignedEmployeeChats: AssignedEmployeeChat[] = realThreads.map((thread) => {
          const sessionId = `${thread.empleadoId}-${thread.pedidoId}`
          return {
            id: sessionId,
            employeeId: sessionId,
            employeeName: thread.empleadoNombre ?? 'Empleado asignado',
            employeeEmail: 'empleado@kendall.com',
            employeeRole: 'Empleado asignado',
            pedidoId: thread.pedidoId,
            pedidoCodigo: thread.pedidoCodigo,
            pedidoEstado: thread.pedidoEstado,
            messages: [],
          }
        })

        setAssignedEmployeeChats(nextAssignedEmployeeChats)
        if (nextAssignedEmployeeChats.length === 0) {
          setSelectedEmployeeId('')
          setVendorMessages([])
          return
        }

        const selectedThread = nextAssignedEmployeeChats.find((employee) => employee.employeeId === selectedEmployeeId)
        const fallbackEmployee = selectedThread ?? nextAssignedEmployeeChats[0]

        if (fallbackEmployee?.pedidoId && usuario) {
          const messages = await ChatService.listarMensajes(fallbackEmployee.pedidoId)
          const currentUserId = usuario.id
          const mappedMessages = messages.map((message) => ChatService.toChatMessage(message, message.emisorId === currentUserId ? 'user' : 'vendor'))
          setSelectedEmployeeId(fallbackEmployee.employeeId)
          setVendorMessages(mappedMessages)
        } else {
          setSelectedEmployeeId(fallbackEmployee.employeeId)
          setVendorMessages([])
        }
      } catch (err) {
        console.error('Error loading chat threads', err)
        setError(err instanceof Error ? err.message : 'No se pudo cargar el chat')
      } finally {
      }
    }

    void syncVendorMessages()
    refreshTimer = window.setInterval(() => {
      void syncVendorMessages()
    }, 3000)

    return () => {
      if (refreshTimer) {
        window.clearInterval(refreshTimer)
      }
    }
  }, [currentOrderId, selectedEmployeeId, usuario, variant])

  const toggleFilter = (filter: string) => {
    setActiveFilters((currentFilters) =>
      currentFilters.includes(filter)
        ? currentFilters.filter((value) => value !== filter)
        : [...currentFilters, filter],
    )
  }

  const clearFilters = () => {
    setActiveFilters([])
    setActiveCategory('Todos')
    setSearchQuery('')
  }

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return products.filter((product) => {
      if (activeCategory !== 'Todos') {
        if (activeCategory === 'Ofertas') {
          if (typeof product.discount !== 'number') {
            return false
          }
        } else if (product.category.toLowerCase() !== activeCategory.toLowerCase()) {
          return false
        }
      }

      if (activeFilters.length > 0) {
        const matchesStatus = activeFilters.every((filter) => {
          if (filter === 'En stock') {
            return product.inStock
          }

          if (filter === 'Ultimas unidades') {
            return product.lowStock
          }

          if (filter === 'Con oferta') {
            return typeof product.discount === 'number'
          }

          return false
        })

        if (!matchesStatus) {
          return false
        }
      }

      if (normalizedQuery) {
        const searchable = [product.name, product.brand, product.category, ...(product.crops ?? [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        if (!searchable.includes(normalizedQuery)) {
          return false
        }
      }

      return true
    })
  }, [activeCategory, activeFilters, products, searchQuery])

  const cartCount = variant === 'guest' ? 0 : cartItems.reduce((total, item) => total + item.quantity, 0)

  function handleAddToCart(product: Product) {
    setCartItems((currentItems) => {
      const found = currentItems.find((item) => item.product.id === product.id)

      if (found) {
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [...currentItems, { product, quantity: 1 }]
    })
  }

  function handleChangeQty(productId: string, nextQty: number) {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: nextQty < 1 ? 1 : nextQty }
            : item,
        ),
    )
  }

  function handleRemoveFromCart(productId: string) {
    setCartItems((currentItems) => currentItems.filter((item) => item.product.id !== productId))
  }

  async function handleConfirmPayment(receiptData: Omit<PurchaseReceipt, 'receiptId' | 'orderId' | 'purchaseDate'>) {
    try {
      const usuario = AuthService.getUsuario()
      if (!usuario) {
        setError('Usuario no autenticado')
        return
      }

      // Crear pedido en el backend
      const pedidoPayload = {
        clienteId: usuario.id,
        direccionEntrega: usuario.direccion || 'Direccion no registrada',
        zonaId: usuario.zonaId || 1,
        items: cartItems.map((item) => ({
          productoId: parseInt(item.product.id),
          cantidad: item.quantity,
        })),
      }

      const createdPedido = await PedidosService.crearPedido(pedidoPayload)

      // Generar recibo
      const serial = buildReceiptStamp()
      const orderId = `KD-${serial}`
      const receiptId = `RCPT-${serial}`

      setCurrentPedidoId(createdPedido.id)
      setCurrentOrderId(createdPedido.codigo || createdPedido.id)
      setOrderHistory((currentOrders) => [createdPedido as HistoryOrder, ...currentOrders])
      setCurrentReceipt({
        receiptId,
        orderId,
        purchaseDate: formatReceiptDate(),
        ...receiptData,
      })
      setCartItems([])
      setCurrentSection('recibo')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el pago')
      console.error('Error confirming payment:', err)
    }
  }

  async function handleSendVendorMessage(text: string) {
    if (!usuario) {
      return
    }

    const activeEmployee = assignedEmployeeChats.find((employee) => employee.employeeId === selectedEmployeeId) ?? assignedEmployeeChats[0]
    if (activeEmployee && closedChatStatuses.has(String(activeEmployee.pedidoEstado || '').toUpperCase())) {
      setError('El chat de este pedido esta cerrado porque ya fue entregado o cancelado.')
      return
    }

    const pedidoId = activeEmployee?.pedidoId ?? currentPedidoId ?? undefined

    if (!pedidoId) {
      setError('No hay un pedido activo para enviar el mensaje.')
      return
    }

    try {
      const response = await ChatService.enviarMensaje({
        pedidoId,
        texto: text,
      })

      const messageObj = ChatService.toChatMessage(response, 'user')
      setVendorMessages((current) => [...current, messageObj])
      setAssignedEmployeeChats((current) => current.map((item) => item.employeeId === activeEmployee?.employeeId ? { ...item, messages: [...(item.messages || []), messageObj] } : item))
      setError(null)
    void ChatService.listarMensajes(pedidoId).then((messages) => {
      const mappedMessages = messages.map((message) => ChatService.toChatMessage(message, message.emisorId === usuario.id ? 'user' : 'vendor'))
      setVendorMessages(mappedMessages)
      setAssignedEmployeeChats((current) => current.map((item) => item.employeeId === activeEmployee?.employeeId ? { ...item, messages: mappedMessages } : item))
    })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo enviar el mensaje.'
      setError(message)
      console.error('Error sending chat message:', err)
    }
  }

  async function handleRequestCancelOrder(orderId: number, motivo: string) {
    try {
      const updatedOrder = await PedidosService.solicitarCancelacion(
        orderId,
        motivo,
        'Solicitud enviada desde el panel del cliente.',
      )
      const normalizedUpdatedOrder = {
        ...updatedOrder,
        id: String(updatedOrder.id),
      } as HistoryOrder
      setOrderHistory((currentOrders) =>
        currentOrders.map((order) => (Number(order.id) === updatedOrder.id ? normalizedUpdatedOrder : order)),
      )
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo solicitar la cancelacion'
      setError(message)
      throw err
    }
  }

  async function handleSendAiMessage(text: string) {
    setAiMessages((messages) => [
      ...messages,
      { id: nextId('ai-user'), role: 'user', text, timestamp: 'Ahora' },
    ])

    try {
      const answer = await AiService.recommend(text)
      const hasRecommendations = Boolean(answer.recomendaciones?.length)
      const assistantMessage = {
        id: nextId('ai-reply'),
        role: 'assistant' as const,
        text: hasRecommendations
          ? answer.resumen ?? 'Aquí tienes las recomendaciones:'
          : answer.rawText ?? 'Respuesta de IA',
        timestamp: 'Ahora',
        aiRecommendations: answer.recomendaciones,
        aiResumen: answer.resumen,
      }

      setAiMessages((messages) => [
        ...messages,
        assistantMessage,
      ])
    } catch (err) {
      const errorText = err instanceof Error ? err.message : 'Error al consultar la IA'
      setAiMessages((messages) => [
        ...messages,
        {
          id: nextId('ai-reply'),
          role: 'assistant' as const,
          text: `Lo siento, no pude obtener la respuesta de IA: ${errorText}`,
          timestamp: 'Ahora',
        },
      ])
      setError(errorText)
      console.error('Error sending AI message:', err)
    }
  }

  function renderSection() {
    if (loading && currentSection === 'catalogo') {
      return (
        <main className="client-shell client-main-single" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '600px' }}>
          <p>Cargando productos...</p>
        </main>
      )
    }

    if (error && currentSection === 'catalogo') {
      return (
        <main className="client-shell client-main-single" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '600px' }}>
          <div style={{ textAlign: 'center', padding: '20px', background: 'var(--status-cancelled-bg)', color: 'var(--status-cancelled-text)', borderRadius: '8px' }}>
            <p><strong>Error:</strong> {error}</p>
            <button onClick={() => window.location.reload()} style={{ marginTop: '10px', padding: '8px 16px', background: 'var(--status-cancelled-text)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              Reintentar
            </button>
          </div>
        </main>
      )
    }

    if (variant === 'guest') {
      return (
        <ProductGrid
          categories={categories}
          products={filteredProducts}
          activeCategory={activeCategory}
          activeFilters={activeFilters}
          onCategoryChange={setActiveCategory}
          onToggleFilter={toggleFilter}
          onClearFilters={clearFilters}
          onAddToCart={() => undefined}
          readOnly
        />
      )
    }

    if (currentSection === 'catalogo') {
      return (
        <main className="client-shell client-main-single client-main-single--catalog">
          <section className="client-welcome">
            <div className="client-welcome__content">
              <p className="client-welcome__eyebrow">
                <i className="bi bi-sunrise" aria-hidden="true" />
                Panel de cliente Kendall
              </p>
              <h1 className="client-welcome__title">
                Bienvenido
                {' '}
                {usuario ? (
                  <span className="welcome-name">{usuario.nombres} {usuario.apellidos}</span>
                ) : (
                  <span className="welcome-name">invitado</span>
                )}
              </h1>
              <p className="client-welcome__subtitle">
                Explora tu catálogo personalizado, revisa tus productos disponibles y encuentra recomendaciones para tu cultivo con una experiencia más amplia y cómoda.
              </p>
            </div>
          </section>

          <ProductGrid
            categories={categories}
            products={filteredProducts}
            activeCategory={activeCategory}
            activeFilters={activeFilters}
            onCategoryChange={setActiveCategory}
            onToggleFilter={toggleFilter}
            onClearFilters={clearFilters}
            onAddToCart={handleAddToCart}
          />
        </main>
      )
    }

    if (currentSection === 'carrito') {
      return (
        <main className="client-shell client-main-single">
          <Carrito
            items={cartItems}
            onChangeQty={handleChangeQty}
            onRemove={handleRemoveFromCart}
            onContinueShopping={() => setCurrentSection('catalogo')}
            onCheckout={() => setCurrentSection('pago')}
          />
        </main>
      )
    }

    if (currentSection === 'pago') {
      return (
        <main className="client-shell client-main-single">
          <SeccionPago
            items={cartItems}
            onBack={() => setCurrentSection('carrito')}
            onConfirmPayment={handleConfirmPayment}
          />
        </main>
      )
    }

    if (currentSection === 'recibo') {
      return (
        <main className="client-shell client-main-single">
          <ReceiptPanel
            receipt={currentReceipt}
            onGoTracking={() => setCurrentSection('rastreo')}
            onGoCatalog={() => setCurrentSection('catalogo')}
          />
        </main>
      )
    }

    if (currentSection === 'chat-ia') {
      return (
        <main className="client-shell client-main-single">
          <ChatIA
            messages={aiMessages}
            onSend={handleSendAiMessage}
            onBackToCatalog={() => setCurrentSection('catalogo')}
          />
        </main>
      )
    }

    return (
      <main className="client-shell client-main-single">
        <Perfil
          mode={currentSection}
          usuario={usuario}
          products={products}
          orders={orderHistory}
          trackingOrderId={currentOrderId}
          vendorMessages={vendorMessages}
          onSendVendorMessage={handleSendVendorMessage}
          assignedEmployees={assignedEmployeeChats}
          selectedEmployeeId={selectedEmployeeId}
          hasVendorChat={assignedEmployeeChats.length > 0}
          onSelectEmployee={(employeeId) => {
            setSelectedEmployeeId(employeeId)
            const selectedEmployee = assignedEmployeeChats.find((employee) => employee.employeeId === employeeId)
            if (selectedEmployee?.pedidoId) {
              void ChatService.listarMensajes(selectedEmployee.pedidoId).then((messages) => {
                const mappedMessages = messages.map((message) => ChatService.toChatMessage(message, message.emisorId === usuario?.id ? 'user' : 'vendor'))
                setVendorMessages(mappedMessages)
                setAssignedEmployeeChats((current) => current.map((item) => item.employeeId === employeeId && item.pedidoId === selectedEmployee.pedidoId ? { ...item, messages: mappedMessages } : item))
              })
              return
            }
          }}
          onRequestCancelOrder={handleRequestCancelOrder}
          onGoVendorChat={() => setCurrentSection('chat-vendedor')}
          onNavigateSection={setCurrentSection}
          onGoCatalog={() => setCurrentSection('catalogo')}
        />
      </main>
    )
  }

  return (
    <div className="client-page">
      <Navbar
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onNavigate={setCurrentSection}
        onGoHome={() => setCurrentSection('catalogo')}
        onLogout={onLogout}
        guestMode={variant === 'guest'}
        hasReceipt={Boolean(currentReceipt)}
      />
      {renderSection()}

      {variant !== 'guest' && currentSection === 'catalogo' && (
        <button
          type="button"
          className="ai-assistant-button"
          aria-label="Abrir asistente IA"
          onClick={() => setCurrentSection('chat-ia')}
        >
          IA
        </button>
      )}
    </div>
  )
}

