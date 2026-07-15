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
import type { AssignedEmployeeChat, CartItem, ChatMessage, ClientSection, Product, PurchaseReceipt, TrackingStep } from '../../api/types'
import type { Usuario } from '../../api/types'
import { ProductosService, PedidosService, AuthService, AiService } from '../../api'
import { addVendorChatMessage, getVendorChatThread, listVendorChatThreads, subscribeVendorChatThreads } from '../../api/localChat'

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
          <p>Comprobante simulado generado después de confirmar el pago.</p>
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
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilters, setActiveFilters] = useState<string[]>([])
  const [currentSection, setCurrentSection] = useState<ClientSection>('catalogo')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [trackingSteps, setTrackingSteps] = useState<TrackingStep[]>([
    { title: 'Pedido recibido', description: 'Tu pedido fue registrado y está siendo preparado.', done: true },
    { title: 'Asignación regional', description: 'Se asignó un empleado cercano a tu zona para seguimiento.', done: true },
    { title: 'En ruta', description: 'El pedido saldrá pronto hacia tu dirección.', done: false },
    { title: 'Entregado', description: 'Tu pedido llegará a su destino.', done: false },
  ])
  const [currentOrderId, setCurrentOrderId] = useState('KD-2026-0500')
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
  const [orderHistory, setOrderHistory] = useState<any[]>([])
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
        setOrderHistory(pedidosData)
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
          setOrderHistory(pedidosData)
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
  }, [variant])

  useEffect(() => {
    if (!usuario) {
      return
    }

    function syncVendorMessages() {
      if (!usuario) {
        return
      }

      const threads = listVendorChatThreads(usuario.id)
      const nextAssignedEmployeeChats = threads.map((thread) => {
        const employee = thread.assignedEmployee ?? {
          id: 'regional-default',
          name: 'Empleado regional',
          email: 'empleado@kendall.com',
          role: 'Empleado regional',
        }

        return {
          id: employee.id,
          employeeId: employee.id,
          employeeName: employee.name,
          employeeEmail: employee.email,
          employeeRole: employee.role,
          messages: thread.messages,
        }
      })
      setAssignedEmployeeChats(nextAssignedEmployeeChats)

      const selectedThread = nextAssignedEmployeeChats.find((employee) => employee.employeeId === selectedEmployeeId)
      const defaultThread = selectedThread
        ? threads.find((thread) => {
            const employee = thread.assignedEmployee ?? {
              id: 'regional-default',
              name: 'Empleado regional',
              email: 'empleado@kendall.com',
              role: 'Empleado regional',
            }
            return employee.id === selectedThread.employeeId
          })
        : threads[0] ?? getVendorChatThread(usuario.id, `${usuario.nombres} ${usuario.apellidos}`.trim(), currentOrderId)

      if (defaultThread) {
        const fallbackEmployee = defaultThread.assignedEmployee ?? {
          id: 'regional-default',
          name: 'Empleado regional',
          email: 'empleado@kendall.com',
          role: 'Empleado regional',
        }
        setSelectedEmployeeId(fallbackEmployee.id)
        setVendorMessages(defaultThread.messages)
      } else {
        setSelectedEmployeeId('regional-default')
        setVendorMessages([])
      }
    }

    syncVendorMessages()
    return subscribeVendorChatThreads(syncVendorMessages)
  }, [currentOrderId, selectedEmployeeId, usuario])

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

      await PedidosService.crearPedido(pedidoPayload)

      // Generar recibo
      const serial = buildReceiptStamp()
      const orderId = `KD-${serial}`
      const receiptId = `RCPT-${serial}`

      setCurrentOrderId(orderId)
      setCurrentReceipt({
        receiptId,
        orderId,
        purchaseDate: formatReceiptDate(),
        ...receiptData,
      })
      setTrackingSteps((steps) =>
        steps.map((step, index) => (index < 2 ? { ...step, done: true } : { ...step, done: false })),
      )
      setCartItems([])
      setCurrentSection('recibo')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el pago')
      console.error('Error confirming payment:', err)
    }
  }

  function handleSendVendorMessage(text: string) {
    if (!usuario) {
      return
    }

    const activeEmployee = assignedEmployeeChats.find((employee) => employee.employeeId === selectedEmployeeId) ?? assignedEmployeeChats[0]
    const employee = activeEmployee ?? {
      id: 'regional-default',
      employeeId: 'regional-default',
      employeeName: 'Empleado regional',
      employeeEmail: 'empleado@kendall.com',
      employeeRole: 'Empleado regional',
      messages: [],
    }

    const messageObj: ChatMessage = { id: nextId('vendor-user'), role: 'user', text, timestamp: 'Ahora' }

    const updatedThread = addVendorChatMessage(
      usuario.id,
      `${usuario.nombres} ${usuario.apellidos}`.trim(),
      currentOrderId,
      {
        id: employee.employeeId,
        name: employee.employeeName,
        email: employee.employeeEmail,
        role: employee.employeeRole,
      },
      messageObj,
    )

    // Replace the messages for the active employee with the authoritative thread
    setAssignedEmployeeChats((current) =>
      current.map((item) => (item.employeeId === employee.employeeId ? { ...item, messages: updatedThread.messages } : item)),
    )

    // Keep vendorMessages in sync with the selected thread
    setVendorMessages(updatedThread.messages)
  }

  async function handleRequestCancelOrder(orderId: number, motivo: string) {
    try {
      const updatedOrder = await PedidosService.solicitarCancelacion(
        orderId,
        motivo,
        'Solicitud enviada desde el panel del cliente.',
      )
      setOrderHistory((currentOrders) =>
        currentOrders.map((order) => (Number(order.id) === updatedOrder.id ? updatedOrder : order)),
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
        <main className="client-shell client-main-single">
          <section className="client-welcome" style={{ marginBottom: '24px' }}>
            <div>
              <h1>
                Bienvenido
                {' '}
                {usuario ? (
                  <span className="welcome-name">{usuario.nombres} {usuario.apellidos}</span>
                ) : (
                  <span className="welcome-name">invitado</span>
                )}
              </h1>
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
          trackingEta="Mañana entre 4:00 PM y 6:00 PM"
          trackingSteps={trackingSteps}
          vendorMessages={vendorMessages}
          onSendVendorMessage={handleSendVendorMessage}
          assignedEmployees={assignedEmployeeChats}
          selectedEmployeeId={selectedEmployeeId}
          onSelectEmployee={setSelectedEmployeeId}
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

