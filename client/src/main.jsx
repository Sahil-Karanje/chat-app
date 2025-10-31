import { AuthProvider } from './context/AuthContext.jsx';
import { createRoot } from 'react-dom/client';
import './app.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
    // <StrictMode>
    <AuthProvider>
        <App />
    </AuthProvider>
    // </StrictMode>
);
