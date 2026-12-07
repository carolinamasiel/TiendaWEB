import { useState } from 'react'
import Login from './pages/Login.jsx'

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'))

  function guardarSesion(accessToken) {
    localStorage.setItem('accessToken', accessToken)
    setToken(accessToken)
  }

  function cerrarSesion() {
    localStorage.removeItem('accessToken')
    setToken(null)
  }

  if (!token) {
    return <Login onLogin={guardarSesion} />
  }

  return (
    <main className="login-pantalla">
      <section className="login-tarjeta">
        <h1>Sesión iniciada</h1>
        <button type="button" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </section>
    </main>
  )
}