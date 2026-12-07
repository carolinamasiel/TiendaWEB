export async function iniciarSesion(email, password) {
  let respuesta

  try {
    respuesta = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new Error('No se pudo conectar con el API.')
  }

  const resultado = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    throw new Error(
      resultado?.error?.message ??
        resultado?.message ??
        (respuesta.status === 401
          ? 'Correo electrónico o contraseña incorrectos.'
          : 'No se pudo iniciar sesión.'),
    )
  }

const token = resultado?.data?.access_token

  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('No se encontró el token en la respuesta del API.')
  }

  return token
}