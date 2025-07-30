import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminNavbar from './components/AdminNavbar';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';

// Accounts
import Login from './pages/account/Login';
import ResetPassword from './pages/account/ResetPassword';
import ForgotPassword from './pages/account/ForgotPassword';

import Chatbot from './components/Chatbot';

// Admin Components
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHome from './pages/admin/AdminHome';
import AdminAbout from './pages/admin/AdminAbout'
import AccountsList from './pages/admin/AccountsList';
import AddAccount from './pages/admin/AddAccount';
import EditAccount from './pages/admin/EditAccount';
import DeleteAccount from './pages/admin/DeleteAccount';
import AddProduct from './pages/admin/AddProduct';
import EditProduct from './pages/admin/EditProduct';
import DeleteProduct from './pages/admin/DeleteProduct';
import Orders from './pages/admin/Orders';
import PdfUploader from './components/pdfuploader';
//import AdminOurPartners from './pages/admin/AdminOurPartners';
import AdminContactUs from './pages/admin/AdminContactUs';
//import AdminReviews from './pages/admin/AdminReviews';

// Customer Components
import Home from './pages/customer/Home';
import About from './pages/customer/About';
import OurProducts from './pages/customer/OurProducts'
import OurPartners from './pages/customer/OurPartners';
import ContactUs from './pages/customer/ContactUs';
import Reviews from './pages/customer/Reviews';

import Cart from './pages/customer/Cart';
import CustomerInfoWrapper from './pages/customer/CustomerInfoWrapper';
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
  const isAdmin = location.pathname.startsWith('/admin');
  const isAccountPage = location.pathname.startsWith('/account');
  return (
    <>
      {/* Show Navbar only if not on login */}
      {!isAccountPage && (isAdmin ? <AdminNavbar /> : <Navbar />)}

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
          <Route path="/customerinfo" element={<CustomerInfoWrapper />} />
          <Route path="/qrcode/:orderId" element={<QrCode />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/yamahaproducts" element={<YamahaProducts />} />
          <Route path="/hondaproducts" element={<HondaProducts />} />
          <Route path="/boschproducts" element={<BoschProducts />} />

          <Route path="/account/login" element={<Login />} />
          <Route path="/account/reset-password/:token" element={<ResetPassword />} />
          <Route path="/account/forgot-password" element={<ForgotPassword />} />


          {/* Admin Routes */}
          <Route path="/admin/*" element={
            <ProtectedAdminRoute>
              <Routes>
                <Route path="home" element={<AdminHome />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="reviews" element={<Reviews />} />
                <Route path="users" element={<AccountsList />} />
                <Route path="accounts/edit/:id" element={<EditAccount />} />
                <Route path="accounts/add" element={<AddAccount />} />
                <Route path="accounts/delete/:id" element={<DeleteAccount />} />
                <Route path="about" element={<AdminAbout />} />
                <Route path="contact" element={<AdminContactUs />} />
                <Route path="orders" element={<Orders />} />
                <Route path="orders/:orderGroupId" element={<Orders />} />
                <Route path="pdfuploader" element={<PdfUploader />} />
                <Route path="products/add" element={<AddProduct />} />
                <Route path="products/edit/:id" element={<EditProduct />} />
                <Route path="products/delete/:id" element={<DeleteProduct />} />
                
                {/* Uncomment and add the component if you want to enable this route: */}
                {/* <Route path="ourproducts" element={<AdminOurProducts />} /> */}
              </Routes>
            </ProtectedAdminRoute>
          } />
        </Routes>
      </div>

      {/* Only show Footer for customer side */}
      {!isAccountPage && !isAdmin && <Footer />}
      {!isAccountPage && !isAdmin && <Chatbot />}

    </>
  );
}

export default App;