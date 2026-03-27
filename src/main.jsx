import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '.\/index.css'
import AktywnaLekcja from './Czyszczenie_efektow_i_StrictMode.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AktywnaLekcja />
  </StrictMode>,
)
