import { useState } from 'react'
import { iniciarSesion } from '../Api/auth.js'
import '../assets/css/Login.css'

export default function Login({ onLogin }) {
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function manejarEnvio(evento) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)

    setError('')
    setCargando(true)

    try {
      const token = await iniciarSesion(
        datos.get('email').trim(),
        datos.get('password'),
      )
      onLogin(token)
    } catch (error) {
      setError(error.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="login-pantalla login-con-marca">
  <aside className="login-marca" aria-label="MarketPlace">
  <span>MarketPlace<span className="login-marca-punto">.</span></span>
</aside>
      <form className="login-tarjeta" onSubmit={manejarEnvio}>
        <h1>Iniciar sesión</h1>

        <label htmlFor="login-email">Correo electrónico</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
        />

        <label htmlFor="login-password">Contraseña</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />

        {error && <p className="login-error" role="alert">{error}</p>}

        <button type="submit" disabled={cargando}>
          {cargando ? 'Ingresando…' : 'Iniciar sesión'}
        </button>
      </form>
    </main>
  )
}