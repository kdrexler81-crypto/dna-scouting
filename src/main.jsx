// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import './index.css';

const rootEl = document.getElementById('root');
const appTree = (
  <React.StrictMode>
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

const prerenderedPath = rootEl?.getAttribute('data-prerender-path') || '';
const currentPath =
  window.location.pathname.length > 1
    ? window.location.pathname.replace(/\/+$/, '')
    : '/';

if (rootEl && rootEl.hasChildNodes() && prerenderedPath === currentPath) {
  ReactDOM.hydrateRoot(rootEl, appTree);
} else if (rootEl) {
  ReactDOM.createRoot(rootEl).render(appTree);
}
