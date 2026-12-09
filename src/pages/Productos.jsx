import { useEffect, useState } from 'react'
import { listarProductos } from '../Api/productos.js'
import { agregarAlCarrito } from '../Api/carrito.js'
import '../assets/css/Productos.css'

const moneda = new Intl.NumberFormat('es-HN', {
  style: 'currency',
  currency: 'HNL',
})

export default function Productos({ onLogout, onVerCarrito, token }) {
  const [busqueda, setBusqueda] = useState('')
  const [productos, setProductos] = useState(null)
  const [errorCatalogo, setErrorCatalogo] = useState('')
  const [productoEnProceso, setProductoEnProceso] = useState(null)
  const [mensajeCarrito, setMensajeCarrito] = useState('')
  const [errorCarrito, setErrorCarrito] = useState('')

  useEffect(() => {
    const controlador = new AbortController()

    listarProductos(controlador.signal)
      .then(setProductos)
      .catch(() => {
        if (!controlador.signal.aborted) {
          setErrorCatalogo('No se pudo cargar el catálogo. Revisá que TiendaAPI esté corriendo.')
        }
      })

    return () => controlador.abort()
  }, [])

  async function manejarAgregar(producto) {
    setProductoEnProceso(producto.id_producto)
    setMensajeCarrito('')
    setErrorCarrito('')

    try {
      const detalle = await agregarAlCarrito(producto.id_producto, token)
      setMensajeCarrito(`${producto.nombre} · ${detalle.cantidad} en tu carrito`)
    } catch (error) {
      setErrorCarrito(
        error instanceof TypeError
          ? 'No se pudo conectar con el API. Intentá de nuevo.'
          : error.message,
      )
    } finally {
      setProductoEnProceso(null)
    }
  }

  const visibles = productos?.filter((producto) =>
    `${producto.nombre} ${producto.categorias?.nombre ?? ''}`
      .toLocaleLowerCase('es').includes(busqueda.trim().toLocaleLowerCase('es')),
  )

  return (
    <main className="catalogo">
      <header className="catalogo-barra">
        <strong className="catalogo-marca">
          MarketPlace<span aria-hidden="true">.</span>
        </strong>

        <nav className="catalogo-acciones" aria-label="Navegación">
          <button
            className="catalogo-salir"
            type="button"
            onClick={onVerCarrito}
            disabled={productoEnProceso !== null}
          >
            Ver carrito
          </button>

          <button className="catalogo-salir" type="button" onClick={onLogout}>
            Cerrar sesión
          </button>
        </nav>
      </header>

      <section className="catalogo-contenido" aria-labelledby="catalogo-titulo">
        <div className="catalogo-portada">
          <h1 id="catalogo-titulo">Productos</h1>
        </div>

        {mensajeCarrito && (
          <p className="catalogo-mensaje" role="status">{mensajeCarrito}</p>
        )}

        {errorCarrito && (
          <p className="catalogo-error" role="alert">{errorCarrito}</p>
        )}

        {errorCatalogo && (
          <p className="catalogo-error" role="alert">{errorCatalogo}</p>
        )}

        {!errorCatalogo && productos === null && (
          <p role="status">Cargando productos…</p>
        )}

        {productos?.length === 0 && (
          <p>Todavía no hay productos en el catálogo.</p>
        )}

        {productos?.length > 0 && (
          <label className="catalogo-busqueda">
            Buscar productos
            <input type="search" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Nombre o categoría" />
          </label>
        )}

        {productos?.length > 0 && visibles.length === 0 && <p>No encontramos productos con esa búsqueda.</p>}

        {visibles?.length > 0 && (
          <ul className="catalogo-lista" aria-label="Lista de productos">
            {visibles.map((producto) => (
              <li className="catalogo-producto" key={producto.id_producto}>
                {producto.imagen && (
                  <img className="catalogo-foto" src={producto.imagen} alt={producto.nombre} loading="lazy" />
                )}
                <div className="catalogo-identidad">
                  {producto.categorias?.nombre && (
                    <span>{producto.categorias.nombre}</span>
                  )}
                  <h2>{producto.nombre}</h2>
                </div>

                <strong className="catalogo-precio">
                  {moneda.format(Number(producto.precio))}
                </strong>

                <p className="catalogo-stock">
                  {producto.stock > 0 ? `${producto.stock} disponibles` : 'Agotado'}
                </p>

                <button
                  className="catalogo-agregar"
                  type="button"
                  disabled={productoEnProceso !== null || producto.stock <= 0}
                  onClick={() => manejarAgregar(producto)}
                >
                  {productoEnProceso === producto.id_producto
                    ? 'Agregando…'
                    : 'Agregar al carrito'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}