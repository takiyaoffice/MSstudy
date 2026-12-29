import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

void navigator.storage?.persist?.(); // 端末側の自動削除を受けにくくする(対応ブラウザのみ)
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
