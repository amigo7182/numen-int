import { createRoot } from 'react-dom/client';
// Global CSS first, so component styles (CSS Modules) load after it.
import './styles/tokens.css';
import './styles/base.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(<App />);
