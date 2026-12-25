import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { AuthProvider } from './contexts/AuthContext';
import { Toaster } from 'react-hot-toast';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <Toaster position="top-center" toastOptions={{
        style: {
          borderRadius: '16px',
          background: '#333',
          color: '#fff',
          fontSize: '14px',
          fontWeight: 600,
        },
      }} />
      <App />
    </AuthProvider>
  </StrictMode>,
);
