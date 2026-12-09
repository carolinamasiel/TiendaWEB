export async function listarProductos(signal) {
  const respuesta = await fetch('http://localhost:3000/api/productos', { signal })

  if (!respuesta.ok) {
    throw new Error('El API no pudo cargar los productos.')
  }

  const resultado = await respuesta.json()
  return resultado.data
}
const URL_PRODUCTOS = 'http://localhost:3000/api/productos'

async function solicitarAdmin(ruta, token, opciones = {}) {
  const respuesta = await fetch(URL_PRODUCTOS + ruta, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(opciones.body && { 'Content-Type': 'application/json' }),
    },
  })
  const resultado = await respuesta.json()
  if (!respuesta.ok) {
    throw new Error(resultado.error?.details?.map((detalle) => detalle.path).join(', ')
      ? `Revisá estos campos: ${resultado.error.details.map((detalle) => detalle.path).join(', ')}`
      : resultado.error?.message ?? 'No se pudieron guardar los datos.')
  }
  return resultado.data
}

export function cargarAdministracion(token, signal) {
  return solicitarAdmin('/admin', token, { signal })
}

export function guardarProducto(token, id, producto) {
  return solicitarAdmin(id ? `/${id}` : '', token, {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(producto),
  })
}
