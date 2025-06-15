import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './customer/Home';
import Add_Product from './admin/Add_Product';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/admin/add-product" element={<Add_Product />} />
            </Routes>
        </Router>
    );
}

export default App;