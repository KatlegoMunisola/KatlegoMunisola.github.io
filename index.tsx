
import React from 'react';
import { flushSync } from 'react-dom';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Could not find root element");

const root = ReactDOM.createRoot(rootElement);
const render = () => root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Mount section targets before the browser resolves a direct fragment link.
if (['#projects', '#experience', '#contact'].includes(location.hash)) {
  flushSync(render);
} else {
  render();
}
