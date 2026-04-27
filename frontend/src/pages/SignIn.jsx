import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

function SignIn() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const data = await authAPI.login({
        email: formData.email,
        password: formData.password
      });
      
      // Save token and user to localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      const isAdmin = data.user.isAdmin;
      setSuccess(isAdmin ? '✨ Admin login successful! Redirecting to dashboard...' : 'Login successful! Redirecting...');
      
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
      
    } catch (err) {
      setError(err.error || 'Invalid email or password');
      setIsLoading(false);
    }
  };

  const inputStyle = {
    padding: '14px 18px',
    borderRadius: '12px',
    border: '2px solid #e0e0e0',
    background: 'white',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'all 0.3s',
    outline: 'none',
    paddingRight: '45px'
  };

  const buttonStyle = {
    padding: '14px',
    background: 'linear-gradient(135deg, #c62828 0%, #e53935 50%, #c62828 100%)',
    backgroundSize: '200% 100%',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: isLoading ? 'not-allowed' : 'pointer',
    fontSize: '18px',
    fontWeight: 'bold',
    transition: 'all 0.3s',
    boxShadow: '0 4px 15px rgba(198, 40, 40, 0.3)',
    opacity: isLoading ? 0.7 : 1
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 50%, #ffebee 100%)',
      minHeight: '100vh',
      padding: '60px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Background */}
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        overflow: 'hidden'
      }}>
        {[...Array(20)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `float ${3 + Math.random() * 5}s ease-in-out infinite`,
            fontSize: `${15 + Math.random() * 30}px`,
            opacity: 0.1
          }}>
            🩸
          </div>
        ))}
      </div>

      <div style={{
        maxWidth: '450px',
        width: '100%',
        background: 'rgba(255, 255, 255, 0.98)',
        borderRadius: '30px',
        padding: '50px 40px',
        boxShadow: '0 30px 60px rgba(0,0,0,0.15), 0 10px 25px rgba(0,0,0,0.05)',
        animation: 'slideUp 0.6s ease-out',
        position: 'relative',
        zIndex: 1
      }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '35px' }}>
          <div style={{
            fontSize: '60px',
            marginBottom: '15px',
            animation: 'heartBeat 1.5s ease-in-out infinite'
          }}>
            🩸❤️
          </div>
          <h1 style={{
            color: '#c62828',
            fontSize: '36px',
            marginBottom: '10px',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #c62828, #e53935)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Welcome Back!
          </h1>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Sign in to continue your journey of saving lives
          </p>
        </div>

        {/* Admin Login Note */}
        <div style={{
          background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
          padding: '10px 15px',
          borderRadius: '10px',
          marginBottom: '20px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#2e7d32',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          <span>👑</span>
          <span><strong>Demo Admin:</strong> zahid@gmail.com | password: 123456</span>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'linear-gradient(135deg, #f8d7da, #f5c6cb)',
            color: '#721c24',
            padding: '12px 20px',
            borderRadius: '12px',
            marginBottom: '20px',
            textAlign: 'center',
            fontSize: '14px',
            animation: 'shake 0.5s ease-in-out',
            borderLeft: '4px solid #f44336'
          }}>
            ❌ {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div style={{
            background: 'linear-gradient(135deg, #d4edda, #c3e6cb)',
            color: '#155724',
            padding: '12px 20px',
            borderRadius: '12px',
            marginBottom: '20px',
            textAlign: 'center',
            fontSize: '14px',
            animation: 'slideDown 0.3s ease-out',
            borderLeft: '4px solid #4caf50'
          }}>
            ✅ {success}
          </div>
        )}

        {/* Sign In Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={labelStyle}>
              <span style={{ color: '#c62828' }}>📧</span> Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                name="email"
                placeholder="your@email.com"
                style={inputStyle}
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isLoading}
                onFocus={(e) => e.target.style.borderColor = '#c62828'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
              <span style={inputIconStyle}>📧</span>
            </div>
          </div>
          
          <div>
            <label style={labelStyle}>
              <span style={{ color: '#c62828' }}>🔒</span> Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                style={inputStyle}
                value={formData.password}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
              <span 
                style={{ ...inputIconStyle, cursor: 'pointer' }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '👁️' : '🔒'}
              </span>
            </div>
          </div>
          
          {/* Forgot Password Link */}
          <div style={{ textAlign: 'right', marginTop: '-10px' }}>
            <a href="#" style={{
              color: '#c62828',
              fontSize: '12px',
              textDecoration: 'none',
              opacity: 0.7
            }}>
              Forgot Password?
            </a>
          </div>
          
          <button
            type="submit"
            style={buttonStyle}
            disabled={isLoading}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(-3px)';
                e.target.style.boxShadow = '0 8px 25px rgba(198, 40, 40, 0.4)';
                e.target.style.backgroundPosition = '100% 0';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(198, 40, 40, 0.3)';
                e.target.style.backgroundPosition = '0 0';
              }
            }}
          >
            {isLoading ? 'Signing in... 🔄' : 'Sign In 🔐'}
          </button>
        </form>
        
        {/* Sign Up Link */}
        <p style={{
          textAlign: 'center',
          marginTop: '25px',
          color: '#666',
          fontSize: '14px'
        }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ 
            color: '#c62828', 
            textDecoration: 'none', 
            fontWeight: 'bold',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
          onMouseLeave={(e) => e.target.style.textDecoration = 'none'}>
            Sign Up ✨
          </Link>
        </p>

        {/* Quote */}
        <div style={{
          marginTop: '30px',
          padding: '20px',
          background: 'linear-gradient(135deg, #fff5f5, #ffe0e0)',
          borderRadius: '15px',
          textAlign: 'center',
          animation: 'fadeIn 1s ease-out'
        }}>
          <p style={{ 
            fontSize: '14px', 
            color: '#c62828', 
            fontStyle: 'italic',
            margin: 0
          }}>
            "The blood you donate gives someone a chance to live their dreams. Be a hero today!" 🩸
          </p>
        </div>

        {/* Quick Tips */}
        <div style={{
          marginTop: '20px',
          display: 'flex',
          justifyContent: 'center',
          gap: '15px',
          flexWrap: 'wrap'
        }}>
          <div style={tipBadge}>🩸 Save Lives</div>
          <div style={tipBadge}>❤️ Be a Hero</div>
          <div style={tipBadge}>🤝 Help Others</div>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-30px) rotate(5deg);
          }
        }
        
        @keyframes heartBeat {
          0%, 100% {
            transform: scale(1);
          }
          25% {
            transform: scale(1.1);
          }
          50% {
            transform: scale(1.15);
          }
          75% {
            transform: scale(1.1);
          }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  marginBottom: '8px',
  fontWeight: '600',
  color: '#4a1a1a',
  fontSize: '14px'
};

const inputIconStyle = {
  position: 'absolute',
  right: '15px',
  top: '50%',
  transform: 'translateY(-50%)',
  fontSize: '18px',
  opacity: 0.5
};

const tipBadge = {
  padding: '5px 12px',
  background: 'rgba(198, 40, 40, 0.1)',
  borderRadius: '20px',
  fontSize: '11px',
  color: '#c62828',
  fontWeight: 'bold'
};

export default SignIn;