import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Agents from './pages/Agents';
import AddAgent from './pages/AddAgent';
import Lists from './pages/Lists';
import UploadList from './pages/UploadList';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-100">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<PrivateRoute element={<Dashboard />} />} />
            <Route path="/agents" element={<PrivateRoute element={<Agents />} />} />
            <Route path="/agents/add" element={<PrivateRoute element={<AddAgent />} />} />
            <Route path="/lists" element={<PrivateRoute element={<Lists />} />} />
            <Route path="/lists/upload" element={<PrivateRoute element={<UploadList />} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;