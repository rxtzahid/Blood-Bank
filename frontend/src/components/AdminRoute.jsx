import { Navigate } from 'react-router-dom';

function AdminRoute({ children }) {
  // সরাসরি localStorage থেকে চেক করুন
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  console.log('AdminRoute - token:', token);
  console.log('AdminRoute - userStr:', userStr);
  
  if (!token || !userStr) {
    console.log('No token or user, redirect to signin');
    return <Navigate to="/signin" replace />;
  }
  
  let user;
  try {
    user = JSON.parse(userStr);
    console.log('AdminRoute - parsed user:', user);
    console.log('AdminRoute - isAdmin:', user.isAdmin);
  } catch (e) {
    console.error('Failed to parse user:', e);
    return <Navigate to="/signin" replace />;
  }
  
  if (user.isAdmin !== true) {
    console.log('User is not admin, redirect to home');
    return <Navigate to="/" replace />;
  }
  
  console.log('Admin access granted');
  return children;
}

export default AdminRoute;