
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Login.css';
import heroImage from '../assets/login-illustration.png';

function Login() {
    const [role, setRole] = useState('customer');
    const [isRegister, setIsRegister] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Backend authentication will be connected here.
        console.log(
            isRegister ? 'Registration form submitted' : 'Login form submitted',
            'Role:', role
        );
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
                            required
                        />

                        <input
                            type="password"
                            placeholder="🔒  Password"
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
                        >
                            {isRegister ? 'SIGN UP' : 'SIGN IN'}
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
