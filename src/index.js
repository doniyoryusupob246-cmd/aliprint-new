import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ProductPage from './pages/ProductPage';

import poligrafiya from './data/poligrafiya';
import aksessuarlar from './data/aksessuarlar';
import tashqiRekalama from './data/tashqiRekalama';
// Ключ товара = последняя часть его url (/product/rollup -> rollup),
// иначе ссылка не совпадёт с ключом (как было с «Roll up») и страница упадёт.
const products = {};
[...poligrafiya, ...aksessuarlar, ...tashqiRekalama].forEach((item) => {
  products[item.url.split('/').pop()] = {
    title: item.title,
    subtitle: item.subtitle,
    text: item.text,
    image: item.image,
    url: item.url,
  };
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <App
              poligrafiya={poligrafiya}
              tashqiRekalama={tashqiRekalama}
              aksessuarlar={aksessuarlar}
            />
          }
        />
        <Route path="/product/:type" element={<ProductPage data={products} />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
