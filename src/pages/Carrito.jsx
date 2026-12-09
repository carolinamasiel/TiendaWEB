import { useEffect, useState } from 'react'
import {
  obtenerCarrito,
  actualizarCantidad,
  quitarDelCarrito,
} from '../Api/carrito.js'
import '../assets/css/Carrito.css'

const moneda = new Intl.NumberFormat('es-HN', {
  style: 'currency',
  currency: 'HNL',
})

function subtotalEnCentavos(item) {
  return Math.round(Number(item.productos.precio) * 100) * item.cantidad
}

export default function Carrito({ token, onVolver, onLogout }) {
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')
  const [errorOperacion, setErrorOperacion] = useState('')

  useEffect(() => {
    const controlador = new AbortController()

    async function cargar() {
      try {
        const carrito = await obtenerCarrito(token, controlador.signal)
        if (!controlador.signal.aborted) {
          setItems(carrito?.detalle_carrito ?? [])
        }
      } catch (error) {
        if (!controlador.signal.aborted) {
          setErrorCarga(
            error instanceof TypeError
              ? 'No se pudo conectar con TiendaAPI.'
              : error.message,
          )
        }
      } finally {
        if (!controlador.signal.aborted) setCargando(false)
      }
    }

    cargar()
    return () => controlador.abort()
  }, [token])

  async function cambiarProducto(idProducto, cantidad) {
    setGuardando(true)
    setErrorOperacion('')

    try {
      if (cantidad === null) {
        await quitarDelCarrito(idProducto, token)
        setItems((actuales) => actuales.filter((item) => item.id_producto !== idProducto))
      } else {
        const detalle = await actualizarCantidad(idProducto, cantidad, token)
        setItems((actuales) =>
          actuales.map((item) => item.id_producto === idProducto ? detalle : item),
        )
      }
    } catch (error) {
      setErrorOperacion(
        error instanceof TypeError
          ? 'Se perdió la conexión. Volvé a abrir el carrito para revisar cómo quedó.'
          : error.message,
      )
    } finally {
      setGuardando(false)
    }
  }

  const total = items.reduce((suma, item) => suma + subtotalEnCentavos(item), 0)
  const unidades = items.reduce((suma, item) => suma + item.cantidad, 0)

  return (
    <main className="catalogo vista-carrito">
      <header className="catalogo-barra">
        <strong className="catalogo-marca">
          MarketPlace<span aria-hidden="true">.</span>
        </strong>

        <nav className="catalogo-acciones" aria-label="Navegación">
          <button className="catalogo-salir" type="button" onClick={onVolver} disabled={guardando}>
            Volver a productos
          </button>
          <button className="catalogo-salir" type="button" onClick={onLogout}>
            Cerrar sesión
          </button>
        </nav>
      </header>

      <section className="catalogo-contenido" aria-labelledby="carrito-titulo">
        <div className="carrito-encabezado">
          <h1 id="carrito-titulo">Tu carrito</h1>
        </div>

        {cargando && <p role="status">Cargando carrito…</p>}
        {errorCarga && <p className="catalogo-error" role="alert">{errorCarga}</p>}
        {errorOperacion && <p className="catalogo-error" role="alert">{errorOperacion}</p>}

        {!cargando && !errorCarga && items.length === 0 && (
          <p>Tu carrito está vacío. Volvé a Productos para agregar algo.</p>
        )}

        {!cargando && !errorCarga && items.length > 0 && (
          <div className="carrito-contenido">
            <ul className="carrito-lista" aria-label="Productos en tu carrito">
              {items.map((item) => {
                const producto = item.productos

                return (
                  <li className="carrito-fila" key={item.id_producto}>
                    <div className="carrito-producto">
                      {producto.imagen && <img className="carrito-foto" src={producto.imagen} alt="" />}
                      <h2>{producto.nombre}</h2>
                      <span>{moneda.format(Number(producto.precio))} por unidad</span>
                      {(!producto.activo || item.cantidad > producto.stock) && (
                        <small className="carrito-aviso">{producto.activo ? 'La cantidad supera el stock actual' : 'Producto no disponible'}</small>
                      )}
                    </div>

                    <div className="carrito-cantidad" aria-label={`Cantidad de ${producto.nombre}`} role="group">
                      <button
                        type="button"
                        aria-label={`Reducir cantidad de ${producto.nombre}`}
                        disabled={guardando || item.cantidad <= 1}
                        onClick={() => cambiarProducto(item.id_producto, item.cantidad - 1)}
                      >
                        −
                      </button>
                      <span>{item.cantidad}</span>
                      <button
                        type="button"
                        aria-label={`Aumentar cantidad de ${producto.nombre}`}
                        disabled={guardando || !producto.activo || item.cantidad >= producto.stock}
                        onClick={() => cambiarProducto(item.id_producto, item.cantidad + 1)}
                      >
                        +
                      </button>
                    </div>

                    <strong className="carrito-subtotal">
                      {moneda.format(subtotalEnCentavos(item) / 100)}
                    </strong>

                    <button
                      className="carrito-quitar"
                      type="button"
                      aria-label={`Quitar ${producto.nombre} del carrito`}
                      disabled={guardando}
                      onClick={() => cambiarProducto(item.id_producto, null)}
                    >
                      Quitar
                    </button>
                  </li>
                )
              })}
            </ul>

            <aside className="carrito-resumen" aria-labelledby="carrito-resumen-titulo">
              <h2 id="carrito-resumen-titulo">Resumen</h2>
              <p>{unidades} {unidades === 1 ? 'unidad' : 'unidades'}</p>
              <p className="carrito-total" aria-live="polite">
                <span>Total</span>
                <strong>{moneda.format(total / 100)}</strong>
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  )
}