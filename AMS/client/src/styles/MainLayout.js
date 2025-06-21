import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import AdminNavbar from '../components/AdminNavbar';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      {isAdmin ? <AdminNavbar /> : <Navbar />}
      <div className="p-6 min-h-[calc(100vh-120px)]">  {/* Adjust height as needed */}
        {children}
      </div>
      {!isAdmin && <Footer />}
    </>
  );
};

export default MainLayout;