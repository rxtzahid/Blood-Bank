import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // localStorage থেকে user এবং token চেক করুন
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (token && user) {
      setCurrentUser(user);
    } else {
      setCurrentUser(null);
    }
  }, [location]);

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('currentUser'); // পুরনো ডাটা ক্লিয়ার
    setCurrentUser(null);
    navigate('/');
  };

  // লগইন করা ইউজারের জন্য লিংক
  const loggedInLinks = [
    { name: '🏠 Home', path: '/', id: 'home' },
    { name: '🩸 Donate', path: '/donate-blood', id: 'donate' },
    { name: '🚨 Need Blood', path: '/indeed-blood', id: 'indeed' },
    { name: '📞 Contact', path: '/contact', id: 'contact' },
  ];

  // লগইন না করা ইউজারের জন্য লিংক (শুধু Home)
  const loggedOutLinks = [
    { name: '🏠 Home', path: '/', id: 'home' },
  ];

  const navLinks = currentUser ? loggedInLinks : loggedOutLinks;

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #ffffff 0%, #fff5f5 100%)',
      borderBottom: '1px solid rgba(198, 40, 40, 0.2)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 20px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '70px'
        }}>
          
          {/* Logo */}
          <Link to="/" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none'
          }}>
            <div style={{
              fontSize: '32px',
              animation: 'heartBeat 1.5s ease-in-out infinite'
            }}>
              🩸
            </div>
            <div>
              <span style={{
                fontSize: '22px',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Blood Bank
              </span>
              <span style={{
                fontSize: '10px',
                display: 'block',
                color: '#999',
                marginTop: '-2px'
              }}>
                Save Lives
              </span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div style={{
            display: 'flex',
            gap: '25px',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            {navLinks.map((link) => (
              <Link
                key={link.id}
                to={link.path}
                style={{
                  color: location.pathname === link.path ? '#c62828' : '#555',
                  textDecoration: 'none',
                  fontWeight: location.pathname === link.path ? 'bold' : '500',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  transition: 'all 0.3s',
                  background: location.pathname === link.path ? 'rgba(198, 40, 40, 0.1)' : 'transparent'
                }}
              >
                {link.name}
              </Link>
            ))}

            {/* Admin Link - শুধুমাত্র অ্যাডমিন দেখতে পাবে এবং লগইন করলে */}
            {currentUser && currentUser.isAdmin === true && (
              <Link
                to="/admin"
                style={{
                  color: location.pathname === '/admin' ? '#c62828' : '#555',
                  textDecoration: 'none',
                  fontWeight: location.pathname === '/admin' ? 'bold' : '500',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  transition: 'all 0.3s',
                  background: location.pathname === '/admin' ? 'rgba(198, 40, 40, 0.1)' : 'transparent'
                }}
              >
                👨‍💼 Admin
              </Link>
            )}

            {/* Auth Section */}
            <div style={{ marginLeft: '15px', display: 'flex', gap: '12px', alignItems: 'center' }}>
              {currentUser ? (
                <>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '5px 12px',
                    background: 'rgba(198, 40, 40, 0.1)',
                    borderRadius: '30px'
                  }}>
                    <span style={{ fontSize: '20px' }}>👤</span>
                    <span style={{ 
                      color: '#c62828', 
                      fontWeight: 'bold',
                      fontSize: '14px'
                    }}>
                      {currentUser.fullName ? currentUser.fullName.split(' ')[0] : currentUser.fullName}
                    </span>
                    {currentUser.isAdmin && (
                      <span style={{
                        background: '#c62828',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '10px',
                        marginLeft: '5px'
                      }}>
                        Admin
                      </span>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    style={{
                      padding: '8px 20px',
                      background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '25px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxShadow: '0 2px 8px rgba(198, 40, 40, 0.3)'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 4px 15px rgba(198, 40, 40, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 2px 8px rgba(198, 40, 40, 0.3)';
                    }}
                  >
                    Logout 🚪
                  </button>
                </>
              ) : (
                <>
                  <Link to="/signin">
                    <button style={{
                      padding: '8px 20px',
                      background: 'transparent',
                      color: '#c62828',
                      border: '2px solid #c62828',
                      borderRadius: '25px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'rgba(198, 40, 40, 0.1)';
                      e.target.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'transparent';
                      e.target.style.transform = 'translateY(0)';
                    }}>
                      Sign In
                    </button>
                  </Link>
                  <Link to="/signup">
                    <button style={{
                      padding: '8px 20px',
                      background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '25px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      transition: 'all 0.3s',
                      boxShadow: '0 2px 8px rgba(198, 40, 40, 0.3)'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 4px 15px rgba(198, 40, 40, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 2px 8px rgba(198, 40, 40, 0.3)';
                    }}>
                      Sign Up
                    </button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.1); }
          50% { transform: scale(1.15); }
          75% { transform: scale(1.1); }
        }
      `}</style>
    </nav>
  );
}

export default Navbar;