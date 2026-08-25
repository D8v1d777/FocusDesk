import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>FocusDesk</h1>
        <p>A focused desktop productivity workspace</p>
      </header>
    </div>
  );
}

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(<App />);