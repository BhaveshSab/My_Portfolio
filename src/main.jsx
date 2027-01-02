import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { initScrollEffects } from './utils/scrollEffects'
import { startLaptopFramePreload } from './utils/laptopFrames'

// Kick off the laptop cinematic's 240-frame download immediately — before
// React renders and without waiting for any lazy chunk or scroll — so every
// frame is already in flight while the hero paints. (Desktop only; phones and
// slow/save-data connections skip the cinematic entirely.)
startLaptopFramePreload();

// Initialize advanced parallax and reveal effects
setTimeout(() => {
  initScrollEffects();
}, 500); // 500ms delay to ensure all DOM elements are rendered

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
