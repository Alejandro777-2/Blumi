import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App, { applyUrlParams } from './App'
import { installHistoryBase } from './lib/routes'
import './styles/blumi.css'

applyUrlParams()
installHistoryBase()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
