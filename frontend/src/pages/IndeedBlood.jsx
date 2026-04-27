import { useState, useEffect } from 'react';
import { donorAPI, requestAPI, stockAPI } from '../services/api';

function IndeedBlood() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('bloodGroup');
  const [filteredDonors, setFilteredDonors] = useState([]);
  const [searched, setSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(null);
  const [requestData, setRequestData] = useState({
    patientName: '',
    bloodGroup: '',
    location: '',
    contact: '',
    urgency: 'normal'
  });

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/signin';
    }
  }, []);

  const handleReceivedBlood = async (donor) => {
    setIsLoading(true);
    
    try {
      // Update donor availability
      await donorAPI.updateAvailability(donor.id, false);
      
      // Update blood stock (reduce by 1)
      await stockAPI.updateStock(donor.bloodGroup, 1, 'remove');
      
      // Create blood received record
      await requestAPI.createBloodReceived({
        donorId: donor.id,
        receivedBy: donor.receiverName || 'Anonymous',
        hospitalName: donor.hospital
      });
      
      alert(`✅ Blood received from ${donor.name} (${donor.bloodGroup}) successfully!`);
      setShowConfirmModal(null);
      
      // Refresh the search results
      if (searched) {
        handleSearch();
      }
      
    } catch (error) {
      alert(error.error || 'Failed to process blood received');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestChange = (e) => {
    setRequestData({
      ...requestData,
      [e.target.name]: e.target.value
    });
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await requestAPI.create(requestData);
      alert('✅ Blood request submitted successfully! Admin will review it.');
      setShowRequestForm(false);
      setRequestData({
        patientName: '',
        bloodGroup: '',
        location: '',
        contact: '',
        urgency: 'normal'
      });
    } catch (error) {
      alert(error.error || 'Failed to submit request');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      alert('Please enter a blood group or district name');
      return;
    }

    setIsLoading(true);
    
    try {
      let results;
      if (searchType === 'bloodGroup') {
        results = await donorAPI.search(searchTerm.toUpperCase(), '');
      } else {
        results = await donorAPI.search('', searchTerm);
      }
      
      setFilteredDonors(results.donors || []);
      setSearched(true);
      
      if (results.donors?.length === 0) {
        alert(`No available donors found for ${searchTerm.toUpperCase()}`);
      }
      
    } catch (error) {
      alert(error.error || 'Search failed. Please try again.');
    } finally {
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
    outline: 'none'
  };

  const buttonStyle = {
    padding: '14px 28px',
    background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: isLoading ? 'not-allowed' : 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s',
    boxShadow: '0 2px 8px rgba(198, 40, 40, 0.3)',
    opacity: isLoading ? 0.7 : 1
  };

  const cardStyle = {
    background: 'white',
    borderRadius: '15px',
    padding: '20px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
    transition: 'transform 0.3s',
    border: '1px solid rgba(198, 40, 40, 0.1)'
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
      minHeight: '100vh',
      padding: '60px 20px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '42px', color: '#c62828', marginBottom: '10px', fontWeight: 'bold' }}>🚨 Need Blood?</h1>
          <p style={{ fontSize: '16px', color: '#666' }}>Search by Blood Group or District to find available donors</p>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <button
            onClick={() => setShowRequestForm(!showRequestForm)}
            disabled={isLoading}
            style={{
              padding: '15px 40px',
              background: '#ff9800',
              color: 'white',
              border: 'none',
              borderRadius: '50px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontSize: '18px',
              fontWeight: 'bold',
              boxShadow: '0 4px 15px rgba(255, 152, 0, 0.3)',
              opacity: isLoading ? 0.7 : 1
            }}
          >
            🚨 Need Blood? Click Here
          </button>
        </div>

        {showRequestForm && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '30px',
            marginBottom: '30px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ color: '#c62828', marginBottom: '20px', textAlign: 'center' }}>Request Blood</h2>
            <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <input type="text" name="patientName" placeholder="Patient Name" style={inputStyle} value={requestData.patientName} onChange={handleRequestChange} required disabled={isLoading} />
              <select name="bloodGroup" style={inputStyle} value={requestData.bloodGroup} onChange={handleRequestChange} required disabled={isLoading}>
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option><option value="A-">A-</option>
                <option value="B+">B+</option><option value="B-">B-</option>
                <option value="O+">O+</option><option value="O-">O-</option>
                <option value="AB+">AB+</option><option value="AB-">AB-</option>
              </select>
              <input type="text" name="location" placeholder="Hospital Name & Location" style={inputStyle} value={requestData.location} onChange={handleRequestChange} required disabled={isLoading} />
              <input type="tel" name="contact" placeholder="Contact Number" style={inputStyle} value={requestData.contact} onChange={handleRequestChange} required disabled={isLoading} />
              <select name="urgency" style={inputStyle} value={requestData.urgency} onChange={handleRequestChange} disabled={isLoading}>
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="emergency">Emergency</option>
              </select>
              <button type="submit" style={buttonStyle} disabled={isLoading}>
                {isLoading ? 'Submitting...' : 'Submit Request 🚨'}
              </button>
            </form>
          </div>
        )}

        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ display: 'flex', gap: '10px', background: '#f5f5f5', padding: '5px', borderRadius: '50px' }}>
              <button 
                onClick={() => setSearchType('bloodGroup')} 
                disabled={isLoading}
                style={{ 
                  padding: '10px 25px', 
                  background: searchType === 'bloodGroup' ? '#c62828' : 'transparent', 
                  color: searchType === 'bloodGroup' ? 'white' : '#666', 
                  border: 'none', 
                  borderRadius: '50px', 
                  cursor: isLoading ? 'not-allowed' : 'pointer', 
                  fontWeight: 'bold' 
                }}
              >
                🩸 Blood Group
              </button>
              <button 
                onClick={() => setSearchType('district')} 
                disabled={isLoading}
                style={{ 
                  padding: '10px 25px', 
                  background: searchType === 'district' ? '#c62828' : 'transparent', 
                  color: searchType === 'district' ? 'white' : '#666', 
                  border: 'none', 
                  borderRadius: '50px', 
                  cursor: isLoading ? 'not-allowed' : 'pointer', 
                  fontWeight: 'bold' 
                }}
              >
                📍 District
              </button>
            </div>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <input 
                type="text" 
                placeholder={searchType === 'bloodGroup' ? 'Enter blood group (e.g., A+, B+, O+)' : 'Enter district name (e.g., Dhaka, Chuadanga)'} 
                style={inputStyle} 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()} 
                disabled={isLoading}
              />
            </div>
            <button onClick={handleSearch} style={buttonStyle} disabled={isLoading}>
              {isLoading ? 'Searching...' : '🔍 Search'}
            </button>
          </div>
        </div>

        {searched && (
          <div>
            {filteredDonors.length > 0 ? (
              <>
                <h2 style={{ fontSize: '24px', color: '#c62828', marginBottom: '20px', textAlign: 'center' }}>🎯 Found {filteredDonors.length} Donor(s)</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '25px' }}>
                  {filteredDonors.map(donor => (
                    <div key={donor.id} style={cardStyle}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                        <h3 style={{ fontSize: '20px', color: '#c62828', margin: 0 }}>{donor.name}</h3>
                        <span style={{ background: '#4caf50', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>Available</span>
                      </div>
                      <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
                        <div>🩸 <strong>Blood Group:</strong> {donor.bloodGroup}</div>
                        <div>📍 <strong>District:</strong> {donor.district}</div>
                        <div>🎂 <strong>Age:</strong> {donor.age} years</div>
                        <div>📞 <strong>Phone:</strong> {donor.phone}</div>
                        <div>🏥 <strong>Hospital:</strong> {donor.hospitalName || donor.hospital}</div>
                      </div>
                      <button
                        onClick={() => setShowConfirmModal(donor)}
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px',
                          background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '10px',
                          cursor: isLoading ? 'not-allowed' : 'pointer',
                          fontWeight: 'bold',
                          opacity: isLoading ? 0.7 : 1
                        }}
                      >
                        Contact Donor 📞
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px', background: 'rgba(255,255,255,0.9)', borderRadius: '20px' }}>
                <span style={{ fontSize: '60px' }}>😔</span>
                <h3 style={{ color: '#666', marginTop: '20px' }}>No donors found for {searchTerm.toUpperCase()}</h3>
                <p style={{ color: '#999' }}>Please try a different blood group or district</p>
              </div>
            )}
          </div>
        )}

        {!searched && !showRequestForm && (
          <div style={{ textAlign: 'center', padding: '80px 20px', background: 'rgba(255,255,255,0.8)', borderRadius: '20px' }}>
            <span style={{ fontSize: '80px' }}>🩸</span>
            <h3 style={{ color: '#666', marginTop: '20px' }}>Search for blood donors by Blood Group or District</h3>
            <p style={{ color: '#999' }}>Example: Search "A+" to find A+ blood donors or "Dhaka" to find donors in Dhaka</p>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '30px',
            maxWidth: '400px',
            width: '90%',
            textAlign: 'center'
          }}>
            <h3 style={{ color: '#c62828', marginBottom: '20px' }}>Confirm Blood Received</h3>
            <p>Donor: <strong>{showConfirmModal.name}</strong></p>
            <p>Blood Group: <strong>{showConfirmModal.bloodGroup}</strong></p>
            <p>District: <strong>{showConfirmModal.district}</strong></p>
            
            <div style={{ margin: '20px 0' }}>
              <input
                type="text"
                placeholder="Receiver Name"
                style={inputStyle}
                onChange={(e) => setShowConfirmModal({ ...showConfirmModal, receiverName: e.target.value })}
                disabled={isLoading}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={() => handleReceivedBlood(showConfirmModal)}
                disabled={isLoading}
                style={{
                  padding: '10px 20px',
                  background: '#4caf50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.7 : 1
                }}
              >
                {isLoading ? 'Processing...' : '✅ Confirm Received'}
              </button>
              <button
                onClick={() => setShowConfirmModal(null)}
                disabled={isLoading}
                style={{
                  padding: '10px 20px',
                  background: '#999',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: isLoading ? 'not-allowed' : 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default IndeedBlood;