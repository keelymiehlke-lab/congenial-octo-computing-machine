import './safeStorage.js'
import React, { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// 🚨 Mobile Error Overlay — catches any JS/React error and shows it on screen
// Remove this once the app is confirmed working on mobile Safari.
(function installErrorOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #__error_overlay { display:none; position:fixed; top:0; left:0; right:0; bottom:0;
      z-index:99999; background:#1a1a2e; color:#ff6b6b; font-family:monospace;
      font-size:13px; padding:24px; overflow-y:auto; white-space:pre-wrap;
      line-height:1.6; border-top:4px solid #ff6b6b; }
    #__error_overlay.visible { display:block; }
    #__error_overlay h2 { color:#ffd93d; font-size:16px; margin:0 0 12px 0; }
    #__error_overlay .err { color:#ff6b6b; margin:4px 0; word-break:break-word; }
    #__error_overlay .stack { color:#a8a8b3; font-size:11px; margin:4px 0 16px 0; }
    #__error_overlay .url { color:#6bcbff; font-size:11px; }
    #__error_overlay hr { border:none; border-top:1px solid #333; margin:16px 0; }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = '__error_overlay';
  document.body.appendChild(overlay);

  function showError(label, msg, url, line, col, err) {
    overlay.innerHTML +=
      '<h2>⚠️ ' + label + '</h2>' +
      '<div class="err">' + (msg || 'Unknown error') + '</div>' +
      (url ? '<div class="url">at ' + url + ':' + line + ':' + col + '</div>' : '') +
      (err && err.stack ? '<div class="stack">' + err.stack.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</div>' : '') +
      '<hr>';
    overlay.classList.add('visible');
  }

  window.onerror = function(msg, url, line, col, err) {
    showError('Uncaught Error', String(msg), url, line, col, err);
    return true;
  };

  window.addEventListener('unhandledrejection', function(e) {
    showError('Unhandled Promise Rejection', String(e.reason || e.reason?.message || e), '', 0, 0, e.reason);
  });

  // Capture early script-load errors
  document.addEventListener('DOMContentLoaded', function() {
    const root = document.getElementById('root');
    if (root && !root.children.length) {
      // If root is still empty after React should have rendered, check in a moment
      setTimeout(function() {
        if (!root.children.length) {
          showError('React Did Not Mount', 'The app failed to render. Check the errors above for details.', '', 0, 0);
        }
      }, 3000);
    }
  });

  console.log('[ErrorOverlay] Installed — errors will appear on screen.');
})();

// Error boundary to catch React render errors
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    const el = document.getElementById('__error_overlay');
    if (el) {
      el.innerHTML +=
        '<h2>⚠️ React Render Error</h2>' +
        '<div class="err">' + (error.message || String(error)) + '</div>' +
        (error.stack ? '<div class="stack">' + error.stack.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</div>' : '') +
        (info.componentStack ? '<div class="stack">' + info.componentStack.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</div>' : '') +
        '<hr>';
      el.classList.add('visible');
    }
  }
  render() {
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
