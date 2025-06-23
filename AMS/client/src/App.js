import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminNavbar from './components/AdminNavbar';

// Accounts
import Login from './pages/account/Login';

// Admin Components
import AdminDashboard from './pages/admin/Dashboard';
import AdminHome from './pages/admin/AdminHome';
import AddProduct from './pages/admin/Add_Product';
//import AdminAbout from './pages/admin/AdminAbout';
//import AdminOurProducts from './pages/admin/AdminOurProducts';
//import AdminOurPartners from './pages/admin/AdminOurPartners';
//import AdminContactUs from './pages/admin/AdminContactUs';
//import AdminReviews from './pages/admin/AdminReviews';

// Customer Components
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
      <MainLayout/>
    </Router>
  );
}

function MainLayout() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/admin/login';
  const isAdmin = location.pathname.startsWith('/admin') && !isLoginPage;

  return (
    <>
      {/* Show Navbar only if not on login */}
      {!isLoginPage && (isAdmin ? <AdminNavbar /> : <Navbar />)}

      <div className="p-6">
        <Routes>
          {/* Customer Routes */}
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
          <Route path="/yamahaproducts" element={<YamahaProducts />} />
          <Route path="/hondaproducts" element={<HondaProducts />} />
          <Route path="/boschproducts" element={<BoschProducts />} />

          <Route path="/account/login" element={<Login />} />

          {/* Admin Routes */}
          <Route path="/admin/home" element={<AdminHome />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/products/add" element={<AddProduct />} />
        </Routes>
      </div>

<<<<<<< Updated upstream
      {/* Only show Footer for customer side */}
      {!isAdmin && !isAccountPage && <Footer />}
=======
      {/* Show Footer only if not on login and not admin */}
      {!isLoginPage && !isAdmin && <Footer />}
>>>>>>> Stashed changes
    </>
  );
}

export default App;
