
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/auth/profile',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to fetch profile');
                }

                setProfile(data.user);

            } catch (error) {
                setMessage(error.message);
            } finally {
                setLoading(false);
            }
        };

        if (!token) {
            navigate('/login', { replace: true });
        } else {
            fetchProfile();
        }
    }, [token, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddressChange = (e) => {
        const { name, value } = e.target;

        setProfile(prev => ({
            ...prev,
            address: {
                ...prev.address,
                [name]: value
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage('');

        try {
            const payload = {
                name: profile.name,
                phone: profile.phone,
                address: profile.address
            };

            if (profile.role === 'technician') {
                payload.experience = Number(profile.experience);
                payload.availability = profile.availability;
            }

            const response = await fetch(
                'http://localhost:5000/api/auth/profile',
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Profile update failed');
            }

            setProfile(data.user);
            setMessage('Profile updated successfully!');

            const storedUser = JSON.parse(
                localStorage.getItem('user') || '{}'
            );

            localStorage.setItem('user', JSON.stringify({
                ...storedUser,
                name: data.user.name
            }));

        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    if (!profile) {
        return <div className="profile-loading">{message}</div>;
    }

    return (
        <div className="profile-page">

            <header className="profile-page-header">
                <div className="profile-brand">
                    <span>Fix</span>Flow
                </div>

                <button
                    className="profile-back-button"
                    onClick={() => navigate(
                        profile.role === 'customer'
                            ? '/customer-dashboard'
                            : profile.role === 'technician'
                                ? '/technician-dashboard'
                                : '/admin-dashboard'
                    )}
                >
                    ← Back to Dashboard
                </button>
            </header>

            <main className="profile-container">

                <div className="profile-heading">
                    <h1>My Profile</h1>
                    <p>Manage your personal information and account details.</p>
                </div>

                <form className="profile-form" onSubmit={handleSubmit}>

                    <div className="profile-card">

                        <div className="profile-card-heading">
                            <h2>Personal Information</h2>
                            <span className="profile-role">
                                {profile.role}
                            </span>
                        </div>

                        <div className="profile-grid">

                            <div className="profile-field">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={profile.name || ''}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    value={profile.email || ''}
                                    readOnly
                                />
                            </div>

                            <div className="profile-field">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={profile.phone || ''}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                />
                            </div>

                        </div>
                    </div>

                    <div className="profile-card">

                        <div className="profile-card-heading">
                            <h2>Address Information</h2>
                        </div>

                        <div className="profile-grid">

                            <div className="profile-field">
                                <label>House / Flat</label>
                                <input
                                    name="house"
                                    value={profile.address?.house || ''}
                                    onChange={handleAddressChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Street</label>
                                <input
                                    name="street"
                                    value={profile.address?.street || ''}
                                    onChange={handleAddressChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Area / Locality</label>
                                <input
                                    name="area"
                                    value={profile.address?.area || ''}
                                    onChange={handleAddressChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>City</label>
                                <input
                                    name="city"
                                    value={profile.address?.city || ''}
                                    onChange={handleAddressChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Pincode</label>
                                <input
                                    name="pincode"
                                    value={profile.address?.pincode || ''}
                                    onChange={handleAddressChange}
                                />
                            </div>

                        </div>
                    </div>

                    {profile.role === 'technician' && (
                        <div className="profile-card">

                            <div className="profile-card-heading">
                                <h2>Technician Information</h2>
                            </div>

                            <div className="profile-grid">

                                <div className="profile-field">
                                    <label>Experience (Years)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        name="experience"
                                        value={profile.experience ?? 0}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>Availability</label>
                                    <select
                                        name="availability"
                                        value={String(profile.availability)}
                                        onChange={(e) =>
                                            setProfile(prev => ({
                                                ...prev,
                                                availability: e.target.value === 'true'
                                            }))
                                        }
                                    >
                                        <option value="true">Available</option>
                                        <option value="false">Unavailable</option>
                                    </select>
                                </div>

                                <div className="profile-field">
                                    <label>Approved Skills</label>
                                    <input
                                        type="text"
                                        value={
                                            profile.skills?.length
                                                ? profile.skills.join(', ')
                                                : 'No skills assigned yet'
                                        }
                                        readOnly
                                    />
                                </div>

                            </div>
                        </div>
                    )}

                    {profile.role !== 'admin' && (
                        <div className="profile-save-section">
                            <button
                                type="submit"
                                className="profile-save-button"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    )}

                    {message && (
                        <p className="profile-message">{message}</p>
                    )}

                </form>

            </main>
        </div>
    );
}

export default Profile;
