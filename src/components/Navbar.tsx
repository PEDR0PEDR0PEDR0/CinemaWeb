import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    // A tag <nav> ocupa 100% (bg-dark)
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      {/* div.container centraliza APENAS os links */}
      <div className="container">
        <Link className="navbar-brand" to="/">
          <i className="bi bi-film me-2"></i>Cinema
        </Link>
        
        <div className="collapse navbar-collapse">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/filmes">
                <i className="bi bi-clapperboard me-1"></i> Filmes
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/salas">
                <i className="bi bi-door-open me-1"></i> Salas
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/sessoes">
                <i className="bi bi-calendar-check me-1"></i> Sessões
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;