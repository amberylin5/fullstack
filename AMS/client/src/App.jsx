import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/customer/Home';
import OurProducts from './pages/customer/OurProducts';
import YamahaProducts from './pages/customer/YamahaProducts';

function App() {
    return (
        <>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/OurProducts" element={<OurProducts />} />
                <Route path="/YamahaProducts" element={<YamahaProducts />} />

                {/* Add these to prevent other warnings */}
                <Route path="/about" element={<div>About Page</div>} />
                <Route path="/partners" element={<div>Partners Page</div>} />
                <Route path="/contact" element={<div>Contact Page</div>} />
                <Route path="/reviews" element={<div>Reviews Page</div>} />
            </Routes>
        </>
    );
}

export default App;