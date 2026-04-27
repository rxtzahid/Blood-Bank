import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';

// Pages
import HomePage from './pages/HomePage';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import DonateBlood from './pages/DonateBlood';
import IndeedBlood from './pages/IndeedBlood';
import Contact from './pages/Contact';
import Admin from './pages/Admin';

import './index.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          
          {/* Private Routes */}
          <Route path="/donate-blood" element={
            <PrivateRoute>
              <DonateBlood />
            </PrivateRoute>
          } />
          
          <Route path="/indeed-blood" element={
            <PrivateRoute>
              <IndeedBlood />
            </PrivateRoute>
          } />
          
          <Route path="/contact" element={
            <PrivateRoute>
              <Contact />
            </PrivateRoute>
          } />
          
          <Route path="/admin" element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;