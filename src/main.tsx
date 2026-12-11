import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { PollarRootProvider } from './components/PollarRootProvider';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PollarRootProvider>
      <App />
    </PollarRootProvider>
  </StrictMode>
);
