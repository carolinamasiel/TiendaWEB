import { useState } from 'react'
import Login from './pages/Login.jsx'
import Productos from './pages/Productos.jsx'
import Carrito from './pages/Carrito.jsx'

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'))
  const [vista, setVista] = useState('productos')

  function guardarSesion(accessToken) {
    localStorage.setItem('accessToken', accessToken)
    setToken(accessToken)
  }

  function cerrarSesion() {
    localStorage.removeItem('accessToken')
    setToken(null)
    setVista('productos')
  }

  if (!token) {
    return <Login onLogin={guardarSesion} />
  }

  if (vista === 'carrito') {
    return (
      <Carrito
        token={token}
        onVolver={() => setVista('productos')}
        onLogout={cerrarSesion}
      />
    )
  }

  return (
    <Productos
      token={token}
      onVerCarrito={() => setVista('carrito')}
      onLogout={cerrarSesion}
    />
  )
}