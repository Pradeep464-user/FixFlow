
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashBoard';
import TechnicianDashboard from './pages/TechnicianDashBoard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/customer-dashboard" element={<CustomerDashboard />} />
            <Route path="/technician-dashboard" element={<TechnicianDashboard />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Routes>
    );
}

export default App;
