import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { ThemeProvider } from './context/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';

const root = ReactDOM.createRoot(document.getElementById('root'));

const renderError = (error) => {
  document.body.innerHTML = `
    <div style="padding: 2rem; color: #B0284F; font-family: sans-serif;">
      <h1>Application Failed to Start</h1>
      <p>There was an error initializing the application.</p>
      <pre style="background: #f5f5f5; padding: 1rem; border-radius: 12px; overflow: auto;">${error.toString()}</pre>
    </div>
  `;
};

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}

import('./App.jsx')
  .then((appModule) => {
    const AppComponent = appModule.default;
    try {
      root.render(
        <React.StrictMode>
          <ErrorBoundary>
            <ThemeProvider>
              {React.createElement(AppComponent)}
            </ThemeProvider>
          </ErrorBoundary>
        </React.StrictMode>
      );
    } catch (e) {
      renderError(e);
    }
  })
  .catch(renderError);
