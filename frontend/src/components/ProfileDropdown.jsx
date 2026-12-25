
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProfileDropdown.css';

function ProfileDropdown({ onProfileClick }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    // Get logged-in user
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const userName = user.name || 'User';
    const userRole = user.role || 'customer';

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleOutsideClick(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        function handleEscape(event) {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        navigate('/login', { replace: true });
    };

    const handleProfile = () => {
        setIsOpen(false);

        if (onProfileClick) {
            onProfileClick();
        } else {
            navigate('/profile');
        }
    };

    // Get first letter of name
    const initial = userName.charAt(0).toUpperCase();

    return (
        <div className="profile-dropdown" ref={dropdownRef}>

            <button
                className="profile-avatar-button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Open profile menu"
                aria-expanded={isOpen}
            >
                <span className="profile-avatar">
                    {initial}
                </span>

                <span className={`profile-chevron ${isOpen ? 'rotate' : ''}`}>
                    ▼
                </span>
            </button>

            {isOpen && (
                <div className="profile-menu">

                    <div className="profile-menu-header">
                        <div className="profile-avatar profile-avatar-large">
                            {initial}
                        </div>

                        <div className="profile-user-info">
                            <h4>{userName}</h4>
                            <p>
                                {userRole.charAt(0).toUpperCase() +
                                    userRole.slice(1)}
                            </p>
                        </div>
                    </div>

                    <div className="profile-menu-divider"></div>

                    <button
                        className="profile-menu-item"
                        onClick={handleProfile}
                    >
                        <span>👤</span>
                        My Profile
                    </button>

                    <button
                        className="profile-menu-item logout-item"
                        onClick={handleLogout}
                    >
                        <span>↪</span>
                        Log Out
                    </button>

                </div>
            )}
        </div>
    );
}

export default ProfileDropdown;
