const URL_CARRITO = 'http://localhost:3000/api/carrito'

async function solicitarCarrito(token, { ruta = '', method = 'GET', body, signal } = {}) {
  const headers = { Authorization: `Bearer ${token}` }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const respuesta = await fetch(`${URL_CARRITO}${ruta}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })

  const resultado = await respuesta.json().catch(() => null)

  if (respuesta.status === 401) {
    throw new Error('Tu sesión venció. Cerrá sesión y volvé a entrar.')
  }

  if (!respuesta.ok || resultado?.success !== true) {
    throw new Error(
      resultado?.error?.message ??
        resultado?.message ??
        'No se pudo completar la operación del carrito.',
    )
  }

  return resultado.data
}

export function obtenerCarrito(token, signal) {
  return solicitarCarrito(token, { signal })
}

export function agregarAlCarrito(idProducto, token) {
  return solicitarCarrito(token, {
    method: 'POST',
    body: { id_producto: idProducto, cantidad: 1 },
  })
}

export function actualizarCantidad(idProducto, cantidad, token) {
  return solicitarCarrito(token, {
    ruta: `/${idProducto}`,
    method: 'PATCH',
    body: { cantidad },
  })
}

export function quitarDelCarrito(idProducto, token) {
  return solicitarCarrito(token, {
    ruta: `/${idProducto}`,
    method: 'DELETE',
  })
}