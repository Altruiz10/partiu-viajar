import '@fontsource-variable/figtree'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './telas/App'
import { ContextoDeIdioma } from './telas/contexto'
import './telas/estilo.css'

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <ContextoDeIdioma value="en">
      <App />
    </ContextoDeIdioma>
  </StrictMode>,
)
