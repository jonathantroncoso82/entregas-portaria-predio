import React from 'react';
import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Recepção — Controle de Entregas</h1>
      <Routes>
        <Route path="/" element={<div>Dashboard</div>} />
      </Routes>
    </div>
  );
}

export default App;
