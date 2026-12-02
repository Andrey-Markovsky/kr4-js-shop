import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/style.css';
import './styles/responsive.css';
import { featuredProduct } from './data/products.js';
import { runLesson15ConsoleDemo } from './utils/productUtils.js';

runLesson15ConsoleDemo(featuredProduct);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
