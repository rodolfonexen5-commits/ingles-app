import { useState } from 'react'
import Bienvenida from './pages/Bienvenida'
import Diagnostico from './pages/Diagnostico'
import Sesion from './pages/Sesion'
import './App.css'

export default function App() {
  const [pantalla, setPantalla] = useState('bienvenida')
  const [perfil, setPerfil] = useState(null)

  const irA = (destino, datos) => {
    if (datos) setPerfil(prev => ({ ...prev, ...datos }))
    setPantalla(destino)
  }

  return (
    <div className="app-container">
      {pantalla === 'bienvenida' && <Bienvenida irA={irA} />}
      {pantalla === 'diagnostico' && <Diagnostico irA={irA} perfil={perfil} />}
      {pantalla === 'sesion' && <Sesion irA={irA} perfil={perfil} />}
    </div>
  )
}
