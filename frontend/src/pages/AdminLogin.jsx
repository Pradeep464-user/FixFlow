import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AdminLogin.css';
import adminImage from '../assets/admin-illustration.png';


function AdminLogin() {

    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');
        setLoading(true);

        try {

            const response = await fetch(
                'http://localhost:5000/api/auth/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email,
                        password,
                        role: 'admin'
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Admin authentication failed'
                );
            }

            // Extra frontend role verification
            if (data.user?.role !== 'admin') {
                throw new Error('You are not authorized to access the Admin Portal.');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            navigate('/admin-dashboard');

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="admin-login-page">

            <div className="admin-login-container">

                {/* LEFT PANEL */}

                <div className="admin-login-left">

                    <h1 className="admin-login-logo">
                        Fix<span>Flow</span>
                    </h1>

                    <div className="admin-login-heading">

                        <span className="admin-login-label">
                            COMPANY ACCESS
                        </span>

                        <h2>Administrator Login</h2>

                        <p>
                            Sign in to manage FixFlow operations,
                            bookings and service technicians.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit}>

                        {error && (
                            <p className="admin-login-error">
                                {error}
                            </p>
                        )}

                        <label htmlFor="admin-email">
                            Email Address
                        </label>

                        <input
                            id="admin-email"
                            type="email"
                            placeholder="Enter administrator email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <label htmlFor="admin-password">
                            Password
                        </label>

                        <input
                            id="admin-password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            className="admin-login-button"
                            disabled={loading}
                        >
                            {loading ? 'AUTHENTICATING...' : 'SIGN IN TO ADMIN PORTAL'}
                        </button>

                    </form>

                   

                    <Link to="/" className="admin-login-back">
                        ← Back to FixFlow
                    </Link>

                    <Link to="/login" className="admin-login-user">
                        Customer / Technician Login
                    </Link>

                </div>

                {/* RIGHT PANEL */}

                <div className="admin-login-right">

                    <img
                    src={adminImage}
                    alt="FixFlow administrator workspace"
                    className="admin-login-illustration"
                    />

                    <div className="admin-login-overlay">

                        <h2>Manage. Monitor. Improve.</h2>

                        <p>
                            Your central workspace for managing
                            FixFlow service operations.
                        </p>

                    </div>

                </div>

            </div>

        </div>

    );
}

export default AdminLogin;