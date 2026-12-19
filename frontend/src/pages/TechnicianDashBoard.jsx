
import { useState, useEffect } from 'react';
import './TechnicianDashboard.css';

function TechnicianDashboard() {

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const [assignedBookings, setAssignedBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch bookings assigned to the logged-in technician
    useEffect(() => {

        const fetchAssignedBookings = async () => {
            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    throw new Error('Please log in again.');
                }

                const response = await fetch(
                    'http://localhost:5000/api/bookings/my-assignments',
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to fetch bookings'
                    );
                }

                setAssignedBookings(data.bookings || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAssignedBookings();

    }, []);

    // Calculate booking statistics
    const inProgressCount = assignedBookings.filter(
        booking => booking.status === 'in-progress'
    ).length;

    const completedCount = assignedBookings.filter(
        booking => booking.status === 'completed'
    ).length;

    return (
        <div className="technician-dashboard">

            {/* TOP NAVBAR */}
            <header className="tech-header">

                <div className="brand">
                    <span className="brand-fix">Fix</span>
                    <span className="brand-flow">Flow</span>
                </div>

                <div className="tech-profile">

                    <div className="profile-avatar">
                        {(user.name || 'T').charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user.name || 'Technician'}</strong>
                        <small>Technician</small>
                    </div>

                </div>

            </header>

            <div className="tech-body">

                {/* SIDEBAR */}
                <aside className="tech-sidebar">

                    <nav>

                        <div className="tech-nav-item active">
                            <span>▦</span> Dashboard
                        </div>

                        <div className="tech-nav-item">
                            <span>🔧</span> Assigned Bookings
                        </div>

                        <div className="tech-nav-item">
                            <span>✓</span> Completed Jobs
                        </div>

                        <div className="tech-nav-item">
                            <span>♟</span> My Profile
                        </div>

                    </nav>

                </aside>

                {/* MAIN CONTENT */}
                <main className="tech-main">

                    <div className="tech-heading">
                        <h1>Technician Dashboard</h1>
                        <p>
                            Manage your assigned repair jobs and service progress.
                        </p>
                    </div>

                    {/* SUMMARY CARDS */}
                    <section className="tech-stats">

                        <div className="tech-stat-card">
                            <span>Total Assigned</span>
                            <h2>{assignedBookings.length}</h2>
                        </div>

                        <div className="tech-stat-card">
                            <span>In Progress</span>
                            <h2>{inProgressCount}</h2>
                        </div>

                        <div className="tech-stat-card">
                            <span>Completed</span>
                            <h2>{completedCount}</h2>
                        </div>

                    </section>

                    {/* ASSIGNED BOOKINGS */}
                    <section className="tech-bookings">

                        <div className="tech-bookings-header">
                            <h2>My Assigned Bookings</h2>
                            <span>{assignedBookings.length} Jobs</span>
                        </div>

                        {loading && (
                            <p>Loading assigned bookings...</p>
                        )}

                        {error && (
                            <p>{error}</p>
                        )}

                        {!loading && !error && assignedBookings.length === 0 && (
                            <p>No assigned bookings found.</p>
                        )}

                        {!loading && !error && assignedBookings.map(booking => (

                            <div
                                className="tech-booking-card"
                                key={booking._id}
                            >

                                <div className="tech-booking-top">

                                    <strong>
                                        Booking #{booking._id.slice(-6)}
                                    </strong>

                                    <span className="tech-status">
                                        {booking.status
                                            .replace('-', ' ')
                                            .toUpperCase()}
                                    </span>

                                </div>

                                <h3>{booking.appliance}</h3>

                                <p>{booking.issueDescription}</p>

                                <div className="tech-booking-details">

                                    <span>
                                        Customer ID: {booking.customer}
                                    </span>

                                    <span>
                                        Preferred Date: {
                                            new Date(
                                                booking.preferredDate
                                            ).toLocaleDateString('en-IN')
                                        }
                                    </span>

                                    <span>
                                        Address: {booking.serviceAddress}
                                    </span>

                                </div>

                                <button className="tech-action-button">
                                    View Booking
                                </button>

                            </div>

                        ))}

                    </section>

                </main>

            </div>

        </div>
    );
}

export default TechnicianDashboard;
