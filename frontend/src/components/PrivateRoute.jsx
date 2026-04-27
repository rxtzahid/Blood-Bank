import { Navigate } from 'react-router-dom';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  console.log('PrivateRoute - token:', !!token);
  console.log('PrivateRoute - userStr:', !!userStr);
  
  if (!token || !userStr) {
    console.log('Not logged in, redirect to signin');
    return <Navigate to="/signin" replace />;
  }
  
  return children;
}

export default PrivateRoute;