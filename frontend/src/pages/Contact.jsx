import { useState } from 'react';
import { contactAPI } from '../services/api';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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
    setError('');
    
    try {
      // API তে মেসেজ পাঠান (ডাটাবেসে সেভ হবে)
      await contactAPI.send({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message
      });
      
      // লোকাল স্টোরেজেও সেভ করুন (ব্যাকআপ হিসেবে)
      const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
      const newMessage = {
        id: Date.now(),
        ...formData,
        date: new Date().toISOString()
      };
      messages.push(newMessage);
      localStorage.setItem('contactMessages', JSON.stringify(messages));
      
      // Show success message
      setIsSubmitted(true);
      setShowPopup(true);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
      
      setTimeout(() => {
        setShowPopup(false);
      }, 3000);
      
      setTimeout(() => {
        setIsSubmitted(false);
      }, 5000);
      
    } catch (err) {
      console.error('Failed to send message:', err);
      setError(err.error || 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    padding: '14px 18px',
    borderRadius: '12px',
    border: '2px solid var(--border)',
    background: 'var(--bg)',
    color: 'var(--text-h)',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'all 0.3s',
    outline: 'none'
  };

  const buttonStyle = {
    padding: '14px',
    background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: isLoading ? 'not-allowed' : 'pointer',
    fontSize: '18px',
    fontWeight: 'bold',
    width: '100%',
    transition: 'all 0.3s',
    boxShadow: '0 4px 15px rgba(198, 40, 40, 0.3)',
    opacity: isLoading ? 0.7 : 1
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#4a1a1a',
    fontSize: '14px'
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
      minHeight: '100vh',
      padding: '60px 20px',
      position: 'relative'
    }}>
      {/* Success Popup */}
      {showPopup && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#4caf50',
          color: 'white',
          padding: '15px 25px',
          borderRadius: '12px',
          boxShadow: '0 5px 20px rgba(0,0,0,0.2)',
          zIndex: 1000,
          animation: 'slideIn 0.3s ease-out'
        }}>
          ✅ Message sent successfully! I'll get back to you soon.
        </div>
      )}

      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header Section */}
        <div style={{
          textAlign: 'center',
          marginBottom: '50px',
          animation: 'slideDown 0.6s ease-out'
        }}>
          <h1 style={{
            fontSize: '48px',
            color: '#c62828',
            marginBottom: '15px',
            fontWeight: 'bold'
          }}>
            📞 Contact Us
          </h1>
          <p style={{
            fontSize: '18px',
            color: '#666',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '40px',
          alignItems: 'start'
        }}>
          {/* Left Side - Contact Info & Motivational */}
          <div style={{
            animation: 'fadeInLeft 0.6s ease-out'
          }}>
            {/* Motivational Card */}
            <div style={{
              background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
              borderRadius: '20px',
              padding: '30px',
              marginBottom: '30px',
              color: 'white',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '50px', marginBottom: '15px' }}>❤️🩸</div>
              <h3 style={{ fontSize: '24px', marginBottom: '10px' }}>Every Drop Saves a Life</h3>
              <p style={{ lineHeight: '1.6', opacity: 0.95 }}>
                "The blood you donate gives someone a chance to live their dreams, 
                celebrate their moments, and cherish their loved ones. Be a hero today!"
              </p>
            </div>

            {/* Contact Information Card */}
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '30px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
              marginBottom: '30px'
            }}>
              <h3 style={{
                fontSize: '24px',
                color: '#c62828',
                marginBottom: '25px',
                borderBottom: '2px solid #ffebee',
                paddingBottom: '10px'
              }}>
                Get in Touch
              </h3>
              
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                  <span style={{ fontSize: '28px' }}>📍</span>
                  <div>
                    <strong style={{ display: 'block', color: '#333' }}>Address</strong>
                    <span style={{ color: '#666' }}>Dhaka, Bangladesh</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                  <span style={{ fontSize: '28px' }}>📞</span>
                  <div>
                    <strong style={{ display: 'block', color: '#333' }}>Phone</strong>
                    <span style={{ color: '#666', fontSize: '18px', fontWeight: 'bold' }}>01728496490</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                  <span style={{ fontSize: '28px' }}>✉️</span>
                  <div>
                    <strong style={{ display: 'block', color: '#333' }}>Email</strong>
                    <span style={{ color: '#666' }}>zahid@gmail.com</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontSize: '28px' }}>🕒</span>
                  <div>
                    <strong style={{ display: 'block', color: '#333' }}>Working Hours</strong>
                    <span style={{ color: '#666' }}>Mon-Sat: 9AM - 6PM</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Founder Card */}
            <div style={{
              background: 'linear-gradient(135deg, #fff5f5 0%, #ffe0e0 100%)',
              borderRadius: '20px',
              padding: '25px',
              border: '2px solid rgba(198, 40, 40, 0.2)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>👨‍💻</div>
              <h4 style={{ color: '#c62828', marginBottom: '5px' }}>Founder & CEO</h4>
              <h3 style={{ fontSize: '22px', marginBottom: '10px' }}>Zahid Hossain</h3>
              <p style={{ color: '#666', fontSize: '14px' }}>
                "Committed to saving lives through blood donation. Together, we can make a difference."
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '15px',
                marginTop: '15px'
              }}>
                <a href="#" style={{ fontSize: '24px', textDecoration: 'none' }}>📧</a>
                <a href="#" style={{ fontSize: '24px', textDecoration: 'none' }}>📱</a>
                <a href="#" style={{ fontSize: '24px', textDecoration: 'none' }}>💼</a>
              </div>
            </div>
          </div>

          {/* Right Side - Message Form */}
          <div style={{
            background: 'white',
            borderRadius: '25px',
            padding: '40px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
            animation: 'fadeInRight 0.6s ease-out'
          }}>
            <h2 style={{
              fontSize: '28px',
              color: '#c62828',
              marginBottom: '10px',
              textAlign: 'center'
            }}>
              Send us a Message
            </h2>
            <p style={{
              textAlign: 'center',
              color: '#666',
              marginBottom: '30px',
              fontSize: '14px'
            }}>
              We'll get back to you within 24 hours
            </p>

            {error && (
              <div style={{
                background: '#f8d7da',
                color: '#721c24',
                padding: '12px',
                borderRadius: '10px',
                marginBottom: '20px',
                textAlign: 'center'
              }}>
                ❌ {error}
              </div>
            )}

            {isSubmitted && (
              <div style={{
                background: '#e8f5e9',
                color: '#2e7d32',
                padding: '12px',
                borderRadius: '10px',
                marginBottom: '20px',
                textAlign: 'center',
                animation: 'fadeInUp 0.3s ease-out'
              }}>
                ✅ Thank you for your message! I'll respond soon.
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={labelStyle}>Your Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  style={inputStyle}
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  onFocus={(e) => e.target.style.borderColor = '#c62828'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div>
                <label style={labelStyle}>Email Address *</label>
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
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div>
                <label style={labelStyle}>Subject *</label>
                <input
                  type="text"
                  name="subject"
                  placeholder="What is this regarding?"
                  style={inputStyle}
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  onFocus={(e) => e.target.style.borderColor = '#c62828'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div>
                <label style={labelStyle}>Your Message *</label>
                <textarea
                  name="message"
                  placeholder="Write your message here..."
                  rows="5"
                  style={inputStyle}
                  value={formData.message}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  onFocus={(e) => e.target.style.borderColor = '#c62828'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <button
                type="submit"
                style={buttonStyle}
                disabled={isLoading}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(198, 40, 40, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(198, 40, 40, 0.3)';
                  }
                }}
              >
                {isLoading ? 'Sending... ✉️' : 'Send Message ✉️'}
              </button>
            </form>

            {/* Additional Note */}
            <div style={{
              marginTop: '25px',
              padding: '15px',
              background: '#fff3cd',
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '13px', color: '#856404', margin: 0 }}>
                💡 We typically respond within 24 hours. Your message is important to us!
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        input:focus, textarea:focus, select:focus {
          border-color: #c62828 !important;
          box-shadow: 0 0 0 3px rgba(198, 40, 40, 0.1);
        }
      `}</style>
    </div>
  );
}

export default Contact;