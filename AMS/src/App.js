import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

import Home from './pages/customer/Home';
import Dashboard from './pages/admin/Dashboard';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="p-6">
        <Routes>
          {/* Customer routes */}
          <Route path="/" element={<Home />} />
        
          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<Dashboard />} />
      
        </Routes>
      </div>
    </Router>
  );
}

export default App;
