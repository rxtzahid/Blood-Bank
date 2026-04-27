import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function HomePage() {
  const [visibleLines, setVisibleLines] = useState([]);

  useEffect(() => {
    const lines = [0, 1, 2, 3, 4];
    lines.forEach((line, index) => {
      setTimeout(() => {
        setVisibleLines(prev => [...prev, line]);
      }, index * 200);
    });
  }, []);

  const poemLines = [
    { text: "A Drop of Life", isTitle: true },
    { text: "A drop of red, so small, so pure," },
    { text: "Can heal a life, can be the cure." },
    { text: "No fame, no gold, no loud applause," },
    { text: "Just quiet love for a noble cause." }
  ];

  const features = [
    { icon: '🩸', title: 'Quick Response', desc: 'Emergency delivery within 2 hours' },
    { icon: '🏥', title: 'Verified Banks', desc: 'Government approved banks' },
    { icon: '❤️', title: 'Safe Donation', desc: '100% safe & hygienic process' },
    { icon: '🤝', title: '24/7 Support', desc: 'Round the clock assistance' },
  ];

  return (
    <div>
      {/* Hero Section with Poem - Compact Version */}
      <div style={{
        background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
        padding: '60px 20px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        minHeight: 'auto'
      }}>
        {/* Background Blood Drops */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          opacity: 0.1
        }}>
          {[...Array(15)].map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
              fontSize: `${15 + Math.random() * 25}px`
            }}>
              🩸
            </div>
          ))}
        </div>

        {/* Poem Container - Compact */}
        <div style={{
          maxWidth: '600px',
          width: '100%',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '25px',
            padding: '40px 35px',
            boxShadow: '0 20px 40px rgba(198, 40, 40, 0.1)',
            border: '1px solid rgba(198, 40, 40, 0.1)'
          }}>
            
            {/* Title */}
            <div style={{
              textAlign: 'center',
              marginBottom: '25px'
            }}>
              <span style={{ fontSize: '28px' }}>🩸</span>
            </div>

            {/* Poem Lines */}
            <div style={{
              fontSize: '18px',
              lineHeight: '1.9',
              color: '#4a1a1a',
              textAlign: 'center',
              fontFamily: 'Georgia, serif'
            }}>
              {poemLines.map((line, index) => (
                <div
                  key={index}
                  style={{
                    marginBottom: line.isTitle ? '25px' : '10px',
                    animation: visibleLines.includes(index) ? 'fadeInSlide 0.5s ease-out forwards' : 'none',
                    opacity: 0,
                    transform: 'translateY(15px)'
                  }}
                >
                  {line.isTitle ? (
                    <div style={{
                      fontSize: '32px',
                      fontWeight: 'bold',
                      background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      paddingBottom: '10px'
                    }}>
                      {line.text}
                    </div>
                  ) : (
                    <div style={{
                      padding: '5px 10px',
                      transition: 'all 0.3s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                      e.currentTarget.style.color = '#c62828';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.color = '#4a1a1a';
                    }}>
                      {line.text}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Decorative Dots */}
            <div style={{
              marginTop: '25px',
              textAlign: 'center',
              display: 'flex',
              justifyContent: 'center',
              gap: '8px'
            }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} style={{
                  width: '5px',
                  height: '5px',
                  background: '#c62828',
                  borderRadius: '50%',
                  animation: `pulse 1.5s ease-in-out infinite ${i * 0.2}s`
                }}></div>
              ))}
            </div>
          </div>

          {/* CTA Buttons - Compact */}
          <div style={{ 
            display: 'flex', 
            gap: '15px', 
            justifyContent: 'center', 
            marginTop: '25px'
          }}>
            <Link to="/donate-blood">
              <button style={{
                padding: '10px 28px',
                fontSize: '16px',
                background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '40px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s',
                boxShadow: '0 2px 8px rgba(198, 40, 40, 0.3)'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}>
                Donate Now 🩸
              </button>
            </Link>
            <Link to="/indeed-blood">
              <button style={{
                padding: '10px 28px',
                fontSize: '16px',
                background: 'transparent',
                color: '#c62828',
                border: '2px solid #c62828',
                borderRadius: '40px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}>
                Need Blood ❤️
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section - Compact */}
      <div style={{
        padding: '50px 20px',
        background: '#fff5f5'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h2 style={{
            textAlign: 'center',
            fontSize: '28px',
            marginBottom: '10px',
            color: '#2c1810'
          }}>
            Why Choose Us?
          </h2>
          <p style={{
            textAlign: 'center',
            fontSize: '14px',
            color: '#666',
            marginBottom: '35px'
          }}>
            We make blood donation easy and accessible
          </p>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px'
          }}>
            {features.map((feature, index) => (
              <div key={index} style={{
                textAlign: 'center',
                padding: '25px 20px',
                background: 'white',
                borderRadius: '15px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                transition: 'transform 0.3s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ fontSize: '40px', marginBottom: '10px' }}>{feature.icon}</div>
                <h3 style={{ fontSize: '18px', marginBottom: '8px', color: '#2c1810' }}>{feature.title}</h3>
                <p style={{ fontSize: '13px', color: '#666', lineHeight: '1.5' }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section - Compact */}
      <div style={{
        padding: '50px 20px',
        background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
        textAlign: 'center'
      }}>
        <h2 style={{
          fontSize: '28px',
          color: 'white',
          marginBottom: '10px'
        }}>
          Ready to Save a Life?
        </h2>
        <p style={{
          fontSize: '14px',
          color: 'rgba(255,255,255,0.9)',
          marginBottom: '25px'
        }}>
          Join thousands of donors making a difference every day
        </p>
        <Link to="/donate-blood">
          <button style={{
            padding: '12px 35px',
            fontSize: '16px',
            background: 'white',
            color: '#c62828',
            border: 'none',
            borderRadius: '40px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'transform 0.3s'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}>
            Become a Donor 🩸
          </button>
        </Link>
      </div>

      {/* Animation Styles */}
      <style>{`
        @keyframes fadeInSlide {
          0% {
            opacity: 0;
            transform: translateY(15px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-15px);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 0.4;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.3);
          }
        }
      `}</style>
    </div>
  );
}

export default HomePage;