import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Dashboard from './pages/admin/Dashboard';

import Home from './pages/customer/Home';
import About from './pages/customer/About';
import OurProducts from './pages/customer/OurProducts'
import OurPartners from './pages/customer/OurPartners';
import ContactUs from './pages/customer/ContactUs';
import Reviews from './pages/customer/Reviews';

import Cart from './pages/customer/Cart';
import CustomerInfo from './pages/customer/CustomerInfo';
import QrCode from './pages/customer/QrCode';

import Profile from './pages/customer/Profile';

import YamahaProducts from './pages/customer/brands/YamahaProducts';
import HondaProducts from './pages/customer/brands/HondaProducts';
import BoschProducts from './pages/customer/brands/BoschProducts';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="p-6">
        <Routes>
          {/* Customer navbar routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/ourproducts" element={<OurProducts />} />
          <Route path="/ourpartners" element={<OurPartners />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/reviews" element={<Reviews />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/customerinfo" element={<CustomerInfo />} />
          <Route path="/qrcode" element={<QrCode />} />

          <Route path="/profile" element={<Profile />} />

          {/* Customer brand routes */}
          <Route path="/yamahaproducts" element={<YamahaProducts />} />
          <Route path="/hondaproducts" element={<HondaProducts />} />
          <Route path="/boschproducts" element={<BoschProducts />} />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<Dashboard />} />
      
        </Routes>
      </div>
      <Footer />
    </Router>
  );
}

export default App;
