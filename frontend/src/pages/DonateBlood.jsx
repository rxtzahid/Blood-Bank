import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { donorAPI, stockAPI } from '../services/api';

function DonateBlood() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    district: '',
    bloodGroup: '',
    age: '',
    phone: '',
    gender: '',
    hospitalName: '',
    lastDonation: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [warningMessage, setWarningMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userLastDonation, setUserLastDonation] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/signin');
    }
    
    const savedDonation = localStorage.getItem('lastDonationDate');
    if (savedDonation) {
      setUserLastDonation(savedDonation);
      checkDonationEligibility(savedDonation);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    if (e.target.name === 'lastDonation') {
      setErrorMessage('');
      setWarningMessage('');
    }
  };

  const calculateDaysDifference = (date1, date2) => {
    const diffTime = Math.abs(new Date(date2) - new Date(date1));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const checkDonationEligibility = (donationDate) => {
    if (!donationDate) return true;
    
    const today = new Date();
    const lastDonation = new Date(donationDate);
    const daysDifference = calculateDaysDifference(today, lastDonation);
    
    if (daysDifference < 90) {
      const remainingDays = 90 - daysDifference;
      setWarningMessage(`⚠️ You donated blood ${daysDifference} days ago. You need to wait ${remainingDays} more days before donating again.`);
      return false;
    } else {
      setWarningMessage('');
      return true;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.lastDonation) {
      const today = new Date();
      const lastDonation = new Date(formData.lastDonation);
      const daysDifference = calculateDaysDifference(today, lastDonation);
      
      if (daysDifference < 90) {
        const remainingDays = 90 - daysDifference;
        setErrorMessage(`❌ You cannot donate blood yet! Only ${remainingDays} days remaining.`);
        return;
      }
    }
    
    if (userLastDonation) {
      const daysDifference = calculateDaysDifference(new Date(), new Date(userLastDonation));
      if (daysDifference < 90) {
        const remainingDays = 90 - daysDifference;
        setErrorMessage(`❌ Please wait ${remainingDays} more days before donating again.`);
        return;
      }
    }
    
    setIsLoading(true);
    
    try {
      // 1. ডোনার তৈরি করুন
      const newDonor = {
        name: formData.name,
        bloodGroup: formData.bloodGroup,
        district: formData.district,
        age: parseInt(formData.age),
        phone: formData.phone,
        gender: formData.gender,
        hospitalName: formData.hospitalName,
        lastDonation: formData.lastDonation
      };
      
      await donorAPI.create(newDonor);
      
      // 2. ব্লাড স্টক আপডেট করুন (ডোনেশন করলে স্টক বাড়বে)
      try {
        await stockAPI.updateStock(formData.bloodGroup, 1, 'add');
        console.log(`✅ Stock updated for ${formData.bloodGroup}`);
      } catch (stockError) {
        console.warn('Stock update failed:', stockError);
        // স্টক আপডেট না হলেও ডোনার সেভ হবে
      }
      
      // Save last donation date to localStorage for eligibility check
      localStorage.setItem('lastDonationDate', formData.lastDonation);
      localStorage.setItem('lastDonorName', formData.name);
      
      setIsSubmitted(true);
      setErrorMessage('');
      setWarningMessage('');
      
      // Reset form
      setFormData({
        name: '',
        district: '',
        bloodGroup: '',
        age: '',
        phone: '',
        gender: '',
        hospitalName: '',
        lastDonation: ''
      });
      
      setTimeout(() => {
        setIsSubmitted(false);
      }, 3000);
      
    } catch (error) {
      setErrorMessage(error.error || 'Failed to register as donor. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const districts = [
    'Bagerhat', 'Bandarban', 'Barguna', 'Barisal', 'Bhola', 'Bogra', 'Brahmanbaria',
    'Chandpur', 'Chapainawabganj', 'Chittagong', 'Chuadanga', 'Comilla', 'Cox\'s Bazar',
    'Dhaka', 'Dinajpur', 'Faridpur', 'Feni', 'Gaibandha', 'Gazipur', 'Gopalganj',
    'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokati', 'Jhenaidah', 'Joypurhat', 'Khagrachhari',
    'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat', 'Madaripur',
    'Magura', 'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj', 'Mymensingh', 'Naogaon',
    'Narail', 'Narayanganj', 'Narsingdi', 'Natore', 'Netrokona', 'Nilphamari', 'Noakhali',
    'Pabna', 'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari', 'Rajshahi', 'Rangamati',
    'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj', 'Sylhet',
    'Tangail', 'Thakurgaon'
  ];

  const inputStyle = {
    padding: '14px 16px',
    borderRadius: '12px',
    border: '2px solid #e0e0e0',
    background: 'white',
    color: '#333',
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
      padding: '60px 20px'
    }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        {/* Motivational Card */}
        <div style={{
          background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '30px',
          textAlign: 'center',
          animation: 'slideDown 0.6s ease-out'
        }}>
          <div style={{ fontSize: '50px', marginBottom: '10px' }}>🩸❤️</div>
          <h2 style={{ color: 'white', fontSize: '28px', marginBottom: '10px', fontWeight: 'bold' }}>Be a Hero Today!</h2>
          <p style={{ color: 'rgba(255,255,255,0.95)', fontSize: '16px', lineHeight: '1.6' }}>
            "Every drop counts. Your donation can save up to 3 lives.<br />
            Join thousands of heroes who are making a difference every day."
          </p>
        </div>

        {warningMessage && (
          <div style={{
            background: '#fff3cd',
            border: '2px solid #ffc107',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '20px',
            animation: 'shake 0.5s ease-in-out'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>⚠️</span>
              <p style={{ color: '#856404', margin: 0, fontSize: '14px' }}>{warningMessage}</p>
            </div>
          </div>
        )}

        {/* Form Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '25px',
          padding: '40px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.1)'
        }}>
          <h1 style={{ color: '#c62828', fontSize: '32px', marginBottom: '10px', textAlign: 'center', fontWeight: 'bold' }}>Donate Blood</h1>
          <p style={{ textAlign: 'center', marginBottom: '30px', color: '#666', fontSize: '14px' }}>Fill out the form below to register as a donor</p>

          {isSubmitted && (
            <div style={{
              background: '#4caf50',
              color: 'white',
              padding: '15px',
              borderRadius: '10px',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              ✅ Thank you for registering! Blood stock has been updated.
            </div>
          )}

          {errorMessage && (
            <div style={{
              background: '#f8d7da',
              color: '#721c24',
              padding: '15px',
              borderRadius: '10px',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              {errorMessage}
            </div>
          )}
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={labelStyle}>Full Name *</label>
              <input type="text" name="name" placeholder="Enter your full name" style={inputStyle} value={formData.name} onChange={handleChange} required disabled={isLoading} />
            </div>

            <div>
              <label style={labelStyle}>District *</label>
              <select name="district" style={inputStyle} value={formData.district} onChange={handleChange} required disabled={isLoading}>
                <option value="">Select District</option>
                {districts.map(district => <option key={district} value={district}>{district}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={labelStyle}>Blood Group *</label>
                <select name="bloodGroup" style={inputStyle} value={formData.bloodGroup} onChange={handleChange} required disabled={isLoading}>
                  <option value="">Select Group</option>
                  <option value="A+">A+</option><option value="A-">A-</option>
                  <option value="B+">B+</option><option value="B-">B-</option>
                  <option value="O+">O+</option><option value="O-">O-</option>
                  <option value="AB+">AB+</option><option value="AB-">AB-</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Age *</label>
                <input type="number" name="age" placeholder="18-65 years" style={inputStyle} value={formData.age} onChange={handleChange} required min="18" max="65" disabled={isLoading} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={labelStyle}>Phone Number *</label>
                <input type="tel" name="phone" placeholder="01XXXXXXXXX" style={inputStyle} value={formData.phone} onChange={handleChange} required disabled={isLoading} />
              </div>
              <div>
                <label style={labelStyle}>Gender *</label>
                <select name="gender" style={inputStyle} value={formData.gender} onChange={handleChange} required disabled={isLoading}>
                  <option value="">Select Gender</option>
                  <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* Hospital Name Field */}
            <div>
              <label style={labelStyle}>Hospital Name *</label>
              <input 
                type="text" 
                name="hospitalName" 
                placeholder="Enter hospital name (e.g., Dhaka Medical College, Square Hospital)" 
                style={inputStyle} 
                value={formData.hospitalName} 
                onChange={handleChange} 
                required 
                disabled={isLoading}
              />
              <p style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
                🏥 Where will you donate blood?
              </p>
            </div>

            <div>
              <label style={labelStyle}>Last Donation Date *</label>
              <input type="date" name="lastDonation" style={inputStyle} value={formData.lastDonation} onChange={handleChange} required disabled={isLoading} />
              <p style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
                ⚠️ You can donate blood only once every 90 days
              </p>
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
              {isLoading ? 'Submitting... 🩸' : 'Submit Donation Request 🩸'}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes slideDown { from { opacity: 0; transform: translateY(-30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        input:focus, select:focus { border-color: #c62828 !important; box-shadow: 0 0 0 3px rgba(198, 40, 40, 0.1); }
      `}</style>
    </div>
  );
}

export default DonateBlood;