import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

// Componentes de Layout e Páginas
import Navbar from './components/Navbar';
import Home from './pages/Home';
import FilmePage from './pages/FilmePage';
import SalaPage from './pages/SalaPage';
import SessaoPage from './pages/SessaoPage';

function App() {
  return (
    <Router>
      <Navbar /> 
      {/* GARANTINDO 100% DA LARGURA AQUI */}
      <div className="container-fluid mt-4"> 
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/filmes" element={<FilmePage />} />
          <Route path="/salas" element={<SalaPage />} />
          <Route path="/sessoes" element={<SessaoPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;