import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import MixesApp from './MixesApp.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MixesApp />
  </StrictMode>,
);
