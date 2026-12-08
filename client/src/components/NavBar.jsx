import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    location.pathname === path ? 'nav-link nav-link-active' : 'nav-link';

  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <nav className="navbar" aria-label="Primary">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            SP
          </span>
          <span>SwiftParcel</span>
        </Link>

        <ul className="nav-links">
          <li>
            <Link to="/" className={linkClass('/')}>
              {token ? 'Account' : 'Login'}
            </Link>
          </li>
          {token && (
            <>
              <li>
                <Link to="/book" className={linkClass('/book')}>
                  Book Parcel
                </Link>
              </li>
              <li>
                <Link to="/my-parcels" className={linkClass('/my-parcels')}>
                  My Parcels
                </Link>
              </li>
            </>
          )}
          {token && role === 'agent' && (
            <li>
              <Link to="/agent" className={linkClass('/agent')}>
                Agent Panel
              </Link>
            </li>
          )}
        </ul>

        {token && (
          <div className="nav-user">
            <span className="role-chip">{role}</span>
            <span className="form-hint">{customer?.name}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
