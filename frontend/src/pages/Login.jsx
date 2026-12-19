
import { useState } from 'react';
import { Link, 
    useNavigate } from 'react-router-dom';
import './Login.css';
import heroImage from '../assets/login-illustration.png';

function Login() {
    const [role, setRole] = useState('customer');
    const navigate = useNavigate();
    const [isRegister, setIsRegister] = useState(false);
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
                    role
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        if (data.user.role === 'technician') {
            navigate('/technician-dashboard');
        } else {
            navigate('/customer-dashboard');
        }
    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
};

    return (
        <div className="login-page">
            <div className="login-container">

                {/* LEFT PANEL - LOGIN FORM */}
                <div className="login-left">

                    <h1 className="login-logo">
                        Fix<span>Flow</span>
                    </h1>

                    <h2>
                        {isRegister
                            ? 'Create Your Account'
                            : 'Sign in to FixFlow'}
                    </h2>

                    <p className="login-description">
                        Choose your account type, and enter your details
                    </p>

                    {/* ACCOUNT TYPE SELECTION */}
                    <div className="role-selection">

                        <label>
                            <input
                                type="radio"
                                name="role"
                                value="customer"
                                checked={role === 'customer'}
                                onChange={() => setRole('customer')}
                            />
                            Customer
                        </label>

                        <label>
                            <input
                                type="radio"
                                name="role"
                                value="technician"
                                checked={role === 'technician'}
                                onChange={() => setRole('technician')}
                            />
                            Technician
                        </label>

                    </div>

                    {/* LOGIN / REGISTRATION FORM */}
                    <form onSubmit={handleSubmit}>
                        {error && (
                            <p className="login-error">
                                {error}
                                </p>
)}

                        {isRegister && (
                            <input
                                type="text"
                                placeholder="Full name"
                                required
                            />
                        )}

                        <input
                        type="email"
                        placeholder="✉  E-mail address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        />

                        <input
                        type="password"
                        placeholder="🔒  Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
/>

                        {isRegister && (
                            <input
                                type="password"
                                placeholder="Confirm password"
                                required
                            />
                        )}

                        <button
                        className="sign-in-button"
                        type="submit"
                        disabled={loading}
                        >
                            {loading ? 'PLEASE WAIT...' : 'SIGN IN'}
                            </button>

                    </form>

                    {/* MOBILE REGISTRATION LINK */}
                    <p className="mobile-register">
                        {isRegister
                            ? 'Already have an account?'
                            : "Don't have an account?"}

                        <button
                            type="button"
                            onClick={() => setIsRegister(!isRegister)}
                        >
                            {isRegister ? 'Sign In' : 'Sign Up'}
                        </button>
                    </p>

                    {/* BACK TO HOME */}
                    <Link to="/" className="login-back-home">
                        ← Back to Home
                    </Link>

                </div>

                {/* RIGHT PANEL - FULL ILLUSTRATION */}
                <div className="login-right">

                    <img
                        src={heroImage}
                        alt="FixFlow appliance repair technician"
                        className="login-illustration"
                    />

                </div>

            </div>
        </div>
    );
}

export default Login;
