import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App, { applyUrlParams } from './App'
import './styles/blumi.css'

applyUrlParams()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
