import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, donorAPI, stockAPI, requestAPI } from '../services/api';

function Admin() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [donors, setDonors] = useState([]);
  const [users, setUsers] = useState([]);
  const [bloodStock, setBloodStock] = useState(null);
  const [bloodRequests, setBloodRequests] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('');
  const [stockToAdd, setStockToAdd] = useState('');
  const [stockToRemove, setStockToRemove] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    
    if (!currentUser || currentUser.isAdmin !== true) {
      navigate('/');
    } else {
      setIsAdmin(true);
      loadAllData();
    }
    setLoading(false);
  }, [navigate]);

  const loadAllData = async () => {
    try {
      const usersData = await adminAPI.getAllUsers();
      setUsers(usersData.users || []);
      
      const donorsData = await donorAPI.getAll();
      setDonors(donorsData.donors || []);
      
      const stockData = await stockAPI.getStock();
      setBloodStock(stockData);
      
      const requestsData = await requestAPI.getAll();
      setBloodRequests(requestsData.requests || []);
      
      const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
      setContactMessages(messages);
      
    } catch (error) {
      console.error('Error loading data:', error);
      setMessage('❌ Failed to load data from server');
    }
  };

  const updateBloodStock = async () => {
    if (!selectedBloodGroup) {
      setMessage('❌ Please select a blood group');
      return;
    }
    
    try {
      if (stockToAdd) {
        await stockAPI.updateStock(selectedBloodGroup, parseInt(stockToAdd), 'add');
        setMessage(`✅ Added ${stockToAdd} bags to ${selectedBloodGroup}`);
      }
      
      if (stockToRemove) {
        await stockAPI.updateStock(selectedBloodGroup, parseInt(stockToRemove), 'remove');
        setMessage(`✅ Removed ${stockToRemove} bags from ${selectedBloodGroup}`);
      }
      
      const updatedStock = await stockAPI.getStock();
      setBloodStock(updatedStock);
      
      setStockToAdd('');
      setStockToRemove('');
      setSelectedBloodGroup('');
      
    } catch (error) {
      setMessage(`❌ ${error.error || 'Failed to update stock'}`);
    }
    
    setTimeout(() => setMessage(''), 3000);
  };

  const deleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await adminAPI.deleteUser(userId);
        setUsers(users.filter(user => user.id !== userId));
        setMessage('✅ User deleted successfully');
      } catch (error) {
        setMessage(`❌ ${error.error || 'Failed to delete user'}`);
      }
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const deleteDonor = async (donorId) => {
    if (window.confirm('Are you sure you want to remove this donor?')) {
      try {
        await donorAPI.delete(donorId);
        setDonors(donors.filter(donor => donor.id !== donorId));
        setMessage('✅ Donor removed successfully');
      } catch (error) {
        setMessage(`❌ ${error.error || 'Failed to remove donor'}`);
      }
      setTimeout(() => setMessage(''), 3000);
    }
  };

  // ✅ এই ফাংশনটি আপডেট করা হয়েছে - রিকোয়েস্ট কমপ্লিট করলে স্টক কমবে
  const updateRequestStatus = async (requestId, status) => {
    try {
      const request = bloodRequests.find(req => req.id === requestId);
      
      if (status === 'completed' && request && request.bloodGroup) {
        try {
          await stockAPI.updateStock(request.bloodGroup, 1, 'remove');
          setMessage(`✅ Stock updated: -1 ${request.bloodGroup} bag`);
          const updatedStock = await stockAPI.getStock();
          setBloodStock(updatedStock);
        } catch (stockError) {
          console.error('Stock update failed:', stockError);
          setMessage(`⚠️ Request completed but stock update failed`);
        }
      }
      
      await requestAPI.updateStatus(requestId, status);
      const updatedRequests = bloodRequests.map(req => 
        req.id === requestId ? { ...req, status: status } : req
      );
      setBloodRequests(updatedRequests);
      
      if (status !== 'completed') {
        setMessage(`✅ Request ${status === 'completed' ? 'completed' : 'cancelled'}`);
      }
      
    } catch (error) {
      setMessage(`❌ ${error.error || 'Failed to update request'}`);
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const initializeStock = async () => {
    try {
      setMessage('🔄 Initializing stock...');
      await stockAPI.initialize();
      const updatedStock = await stockAPI.getStock();
      setBloodStock(updatedStock);
      setMessage('✅ Stock initialized successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('❌ Failed to initialize stock');
      console.error(error);
    }
  };

  const deleteMessage = (messageId) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      const updatedMessages = contactMessages.filter(msg => msg.id !== messageId);
      setContactMessages(updatedMessages);
      localStorage.setItem('contactMessages', JSON.stringify(updatedMessages));
      setMessage('✅ Message deleted successfully');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const getTotalUsers = () => users.length;
  const getTotalDonors = () => donors.length;
  const getTotalStock = () => bloodStock ? Object.values(bloodStock).reduce((a, b) => a + b, 0) : 0;
  const getTotalRequests = () => bloodRequests.length;
  const getTotalMessages = () => contactMessages.length;

  const buttonStyle = (isActive) => ({
    padding: '12px 24px',
    background: isActive ? '#c62828' : 'transparent',
    color: isActive ? 'white' : '#666',
    border: 'none',
    cursor: 'pointer',
    fontWeight: isActive ? 'bold' : 'normal',
    borderBottom: isActive ? '3px solid #c62828' : 'none',
    transition: 'all 0.3s'
  });

  const cardStyle = {
    background: 'white',
    borderRadius: '15px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
  };

  const thStyle = {
    padding: '12px',
    textAlign: 'left',
    color: 'white'
  };

  const tdStyle = {
    padding: '12px',
    color: '#666'
  };

  const adminBadge = {
    background: '#c62828',
    color: 'white',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '10px',
    marginLeft: '8px',
    display: 'inline-block'
  };

  const inputStyle = {
    padding: '10px 15px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '14px',
    outline: 'none',
    width: 'auto'
  };

  const buttonSubmitStyle = {
    padding: '10px 20px',
    background: '#c62828',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold'
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '24px',
        color: '#c62828'
      }}>
        Loading... 🩸
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div style={{
      background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
      minHeight: '100vh',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        <div style={{
          background: 'linear-gradient(135deg, #c62828 0%, #e53935 100%)',
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '30px',
          color: 'white',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '36px', marginBottom: '10px' }}>Admin Dashboard</h1>
          <p style={{ opacity: 0.95 }}>Manage users, donors, blood stock, and requests</p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={cardStyle}>
            <div style={{ fontSize: '40px' }}>👥</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#c62828' }}>{getTotalUsers()}</div>
            <div style={{ color: '#666' }}>Total Users</div>
          </div>
          <div style={cardStyle}>
            <div style={{ fontSize: '40px' }}>🩸</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#c62828' }}>{getTotalStock()}</div>
            <div style={{ color: '#666' }}>Total Blood Bags</div>
          </div>
          <div style={cardStyle}>
            <div style={{ fontSize: '40px' }}>⭐</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#c62828' }}>{getTotalDonors()}</div>
            <div style={{ color: '#666' }}>Total Donors</div>
          </div>
          <div style={cardStyle}>
            <div style={{ fontSize: '40px' }}>📋</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#c62828' }}>{getTotalRequests()}</div>
            <div style={{ color: '#666' }}>Total Requests</div>
          </div>
          <div style={cardStyle}>
            <div style={{ fontSize: '40px' }}>💬</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#c62828' }}>{getTotalMessages()}</div>
            <div style={{ color: '#666' }}>Messages</div>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '30px',
          borderBottom: '2px solid #e0e0e0',
          flexWrap: 'wrap'
        }}>
          <button onClick={() => setActiveTab('users')} style={buttonStyle(activeTab === 'users')}>👥 All Users</button>
          <button onClick={() => setActiveTab('donors')} style={buttonStyle(activeTab === 'donors')}>🩸 Blood Donors</button>
          <button onClick={() => setActiveTab('bloodStock')} style={buttonStyle(activeTab === 'bloodStock')}>📦 Blood Stock</button>
          <button onClick={() => setActiveTab('requests')} style={buttonStyle(activeTab === 'requests')}>📋 Blood Requests</button>
          <button onClick={() => setActiveTab('messages')} style={buttonStyle(activeTab === 'messages')}>💬 Messages</button>
        </div>

        {message && (
          <div style={{
            background: message.includes('❌') ? '#f8d7da' : '#4caf50',
            color: message.includes('❌') ? '#721c24' : 'white',
            padding: '12px',
            borderRadius: '10px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {message}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div style={cardStyle}>
            <h2 style={{ color: '#c62828', marginBottom: '20px' }}>👥 All Registered Users</h2>
            {users.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#999', padding: '40px' }}>No users registered yet</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#c62828', color: 'white' }}>
                      <th style={thStyle}>SL</th>
                      <th style={thStyle}>Full Name</th>
                      <th style={thStyle}>Email</th>
                      <th style={thStyle}>Role</th>
                      <th style={thStyle}>Registered Date</th>
                      <th style={thStyle}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, index) => (
                      <tr key={user.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                        <td style={tdStyle}>{index + 1}</td>
                        <td style={tdStyle}>
                          {user.fullName}
                          {user.isAdmin && <span style={adminBadge}>Admin</span>}
                        </td>
                        <td style={tdStyle}>{user.email}</td>
                        <td style={tdStyle}>
                          {user.isAdmin ? (
                            <span style={{ color: '#c62828', fontWeight: 'bold' }}>👑 Admin</span>
                          ) : (
                            <span style={{ color: '#4caf50', fontWeight: 'bold' }}>👤 User</span>
                          )}
                        </td>
                        <td style={tdStyle}>{new Date(user.registeredAt).toLocaleDateString()}</td>
                        <td style={tdStyle}>
                          {!user.isAdmin && (
                            <button
                              onClick={() => deleteUser(user.id)}
                              style={{
                                background: '#f44336',
                                color: 'white',
                                border: 'none',
                                padding: '5px 10px',
                                borderRadius: '5px',
                                cursor: 'pointer'
                              }}
                            >
                              Delete
                            </button>
                          )}
                          {user.isAdmin && (
                            <span style={{ color: '#999', fontSize: '12px' }}>Cannot delete</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Donors Tab */}
        {activeTab === 'donors' && (
          <div style={cardStyle}>
            <h2 style={{ color: '#c62828', marginBottom: '20px' }}>🩸 Blood Donors List</h2>
            {donors.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#999', padding: '40px' }}>No donors registered yet</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#c62828', color: 'white' }}>
                      <th style={thStyle}>Name</th>
                      <th style={thStyle}>Blood Group</th>
                      <th style={thStyle}>District</th>
                      <th style={thStyle}>Phone</th>
                      <th style={thStyle}>Age</th>
                      <th style={thStyle}>Status</th>
                      <th style={thStyle}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donors.map((donor) => (
                      <tr key={donor.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                        <td style={tdStyle}>{donor.name}</td>
                        <td style={{ ...tdStyle, fontWeight: 'bold', color: '#c62828' }}>{donor.bloodGroup}</td>
                        <td style={tdStyle}>{donor.district}</td>
                        <td style={tdStyle}>{donor.phone}</td>
                        <td style={tdStyle}>{donor.age}</td>
                        <td style={tdStyle}>
                          {donor.available ? (
                            <span style={{ color: '#4caf50', fontWeight: 'bold' }}>✅ Available</span>
                          ) : (
                            <span style={{ color: '#f44336', fontWeight: 'bold' }}>❌ Not Available</span>
                          )}
                        </td>
                        <td style={tdStyle}>
                          <button
                            onClick={() => deleteDonor(donor.id)}
                            style={{
                              background: '#f44336',
                              color: 'white',
                              border: 'none',
                              padding: '5px 10px',
                              borderRadius: '5px',
                              cursor: 'pointer'
                            }}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Blood Stock Tab */}
        {activeTab === 'bloodStock' && (
          <div style={cardStyle}>
            <h2 style={{ color: '#c62828', marginBottom: '20px' }}>Blood Stock Management</h2>
            
            {!bloodStock || Object.keys(bloodStock).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <p style={{ color: '#666', marginBottom: '20px' }}>No stock data available. Please initialize stock first.</p>
                <button onClick={initializeStock} style={buttonSubmitStyle}>
                  Initialize Stock 🚀
                </button>
              </div>
            ) : (
              <>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '15px',
                  marginBottom: '30px'
                }}>
                  {Object.entries(bloodStock).map(([group, quantity]) => (
                    <div key={group} style={{
                      background: '#f5f5f5',
                      padding: '15px',
                      borderRadius: '10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <strong style={{ fontSize: '18px', color: '#c62828' }}>{group}</strong>
                      <span style={{
                        background: quantity < 10 ? '#ff9800' : '#4caf50',
                        color: 'white',
                        padding: '5px 12px',
                        borderRadius: '20px',
                        fontWeight: 'bold'
                      }}>
                        {quantity} bags
                      </span>
                    </div>
                  ))}
                </div>
                
                <div style={{
                  background: '#f5f5f5',
                  padding: '20px',
                  borderRadius: '15px'
                }}>
                  <h3>Update Stock</h3>
                  <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      style={{ ...inputStyle, minWidth: '150px' }}
                      value={selectedBloodGroup}
                      onChange={(e) => setSelectedBloodGroup(e.target.value)}
                    >
                      <option value="">Select Blood Group</option>
                      {Object.keys(bloodStock).map(group => (
                        <option key={group} value={group}>{group}</option>
                      ))}
                    </select>
                    
                    <input
                      type="number"
                      placeholder="Add bags"
                      style={{ ...inputStyle, width: '120px' }}
                      value={stockToAdd}
                      onChange={(e) => setStockToAdd(e.target.value)}
                    />
                    
                    <input
                      type="number"
                      placeholder="Remove bags"
                      style={{ ...inputStyle, width: '120px' }}
                      value={stockToRemove}
                      onChange={(e) => setStockToRemove(e.target.value)}
                    />
                    
                    <button onClick={updateBloodStock} style={buttonSubmitStyle}>
                      Update Stock
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Blood Requests Tab */}
        {activeTab === 'requests' && (
          <div style={cardStyle}>
            <h2 style={{ color: '#c62828', marginBottom: '20px' }}>Blood Requests</h2>
            {bloodRequests.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#999', padding: '40px' }}>No blood requests yet</p>
            ) : (
              bloodRequests.map(req => (
                <div key={req.id} style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: '10px',
                  padding: '15px',
                  marginBottom: '15px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div>
                      <strong>Patient:</strong> {req.patientName}<br/>
                      <strong>Blood Group:</strong> <span style={{ color: '#c62828', fontWeight: 'bold' }}>{req.bloodGroup}</span><br/>
                      <strong>Location:</strong> {req.location}<br/>
                      <strong>Contact:</strong> {req.contact}<br/>
                      <strong>Status:</strong> 
                      <span style={{
                        background: req.status === 'pending' ? '#ff9800' : '#4caf50',
                        color: 'white',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        marginLeft: '10px'
                      }}>
                        {req.status || 'pending'}
                      </span>
                    </div>
                    <div style={{ marginTop: '10px' }}>
                      <button
                        onClick={() => updateRequestStatus(req.id, 'completed')}
                        style={{
                          background: '#4caf50',
                          color: 'white',
                          border: 'none',
                          padding: '8px 15px',
                          borderRadius: '5px',
                          cursor: 'pointer'
                        }}
                      >
                        Mark Complete
                      </button>
                      <button
                        onClick={() => updateRequestStatus(req.id, 'cancelled')}
                        style={{
                          background: '#f44336',
                          color: 'white',
                          border: 'none',
                          padding: '8px 15px',
                          borderRadius: '5px',
                          cursor: 'pointer'
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Contact Messages Tab */}
        {activeTab === 'messages' && (
          <div style={cardStyle}>
            <h2 style={{ color: '#c62828', marginBottom: '20px' }}>💬 Contact Messages</h2>
            {contactMessages.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#999', padding: '40px' }}>No messages yet</p>
            ) : (
              contactMessages.map(msg => (
                <div key={msg.id} style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: '10px',
                  padding: '15px',
                  marginBottom: '15px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div>
                      <strong>From:</strong> {msg.name} ({msg.email})<br/>
                      <strong>Subject:</strong> {msg.subject}<br/>
                      <strong>Message:</strong> {msg.message}<br/>
                      <strong>Date:</strong> {new Date(msg.date).toLocaleString()}
                    </div>
                    <button
                      onClick={() => deleteMessage(msg.id)}
                      style={{
                        background: '#f44336',
                        color: 'white',
                        border: 'none',
                        padding: '5px 15px',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;