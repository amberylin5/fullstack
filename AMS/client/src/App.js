import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

import Dashboard from './pages/admin/Dashboard';

import Home from './pages/customer/Home';
import About from './pages/customer/About';
import OurProducts from './pages/customer/OurProducts'
import OurPartners from './pages/customer/OurPartners';
import ContactUs from './pages/customer/ContactUs';
import Reviews from './pages/customer/Reviews';

import Cart from './pages/customer/Cart';
import Profile from './pages/customer/Profile';


function App() {
  return (
    <Router>
      <Navbar />
      <div className="p-6">
        <Routes>
          {/* Customer routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/ourproducts" element={<OurProducts />} />
          <Route path="/ourpartners" element={<OurPartners />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/profile" element={<Profile />} />
          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<Dashboard />} />
      
        </Routes>
      </div>
    </Router>
  );
}

export default App;
