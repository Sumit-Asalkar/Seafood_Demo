import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <AppRouter />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3200,
              style: {
                background: '#FFFFFF',
                color: '#172B36',
                border: '1px solid #E5EEEE',
                borderRadius: '14px',
                fontSize: '13px',
                fontWeight: 600,
                boxShadow: '0 6px 20px -4px rgba(8, 126, 139, 0.12)',
              },
            }}
          />
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
