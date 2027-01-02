import '@fontsource-variable/figtree'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './telas/App'
import { ProvedorDeIdioma } from './telas/Idioma'
import './telas/estilo.css'

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <ProvedorDeIdioma>
      <App />
    </ProvedorDeIdioma>
  </StrictMode>,
)
