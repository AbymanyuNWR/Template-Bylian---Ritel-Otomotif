import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './styles/ObsidianTheme.css'
import './i18n'
import { ThemeProvider } from './context/ThemeContext'
import { SocketProvider } from './context/SocketContext'
import { AuraProvider } from './context/AuraContext'
import { CurrencyProvider } from './context/CurrencyContext'

import ErrorBoundary from './components/ErrorBoundary.jsx'

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('SW Registered!', reg))
      .catch(err => console.log('SW Reg error:', err));
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <SocketProvider>
          <AuraProvider>
            <CurrencyProvider>
              <App />
            </CurrencyProvider>
          </AuraProvider>
        </SocketProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
