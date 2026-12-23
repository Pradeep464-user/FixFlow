import { useState, useEffect } from 'react';
import './TechnicianDashBoard.css';

function TechnicianDashboard() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const [assignedBookings, setAssignedBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [updatingBookingId, setUpdatingBookingId] = useState(null);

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
                    throw new Error(data.message || 'Failed to fetch bookings');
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

    const inProgressCount = assignedBookings.filter(
        booking => booking.status === 'in-progress'
    ).length;

    const completedCount = assignedBookings.filter(
        booking => booking.status === 'completed'
    ).length;

    const updateBookingStatus = async (bookingId, newStatus) => {
        try {
            setActionError('');
            setUpdatingBookingId(bookingId);

            const token = localStorage.getItem('token');

            const response = await fetch(
                `http://localhost:5000/api/bookings/${bookingId}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update booking');
            }

            setAssignedBookings(previousBookings =>
                previousBookings.map(booking =>
                    booking._id === bookingId ? data.booking : booking
                )
            );
        } catch (err) {
            setActionError(err.message);
        } finally {
            setUpdatingBookingId(null);
        }
    };

    return (
        <div className="technician-dashboard">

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

                <main className="tech-main">

                    <div className="tech-heading">
                        <h1>Technician Dashboard</h1>
                        <p>
                            Manage your assigned repair jobs and service progress.
                        </p>
                    </div>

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

                        {actionError && (
                            <p>{actionError}</p>
                        )}

                        {!loading && !error && assignedBookings.length === 0 && (
                            <p>No assigned bookings found.</p>
                        )}

                        {!loading && !error && assignedBookings.map(booking => (

                            <div className="tech-booking-card" key={booking._id}>

                                <div className="tech-booking-top">
                                    <strong>
                                        Booking #{booking._id.slice(-6)}
                                    </strong>

                                    <span className="tech-status">
                                        {booking.status.replace('-', ' ').toUpperCase()}
                                    </span>
                                </div>

                                <h3>{booking.appliance}</h3>

                                <p>{booking.issueDescription}</p>

                                <div className="tech-booking-details">

                                    <span>
                                        Customer ID: {
                                            typeof booking.customer === 'object'
                                                ? booking.customer?.name || booking.customer?._id
                                                : booking.customer
                                        }
                                    </span>

                                    <span>
                                        Preferred Date: {
                                            new Date(booking.preferredDate)
                                                .toLocaleDateString('en-IN')
                                        }
                                    </span>

                                    <span>
                                        Address: {booking.serviceAddress}
                                    </span>

                                </div>

                                {booking.status === 'assigned' && (
                                    <button
                                        className="tech-action-button"
                                        disabled={updatingBookingId !== null}
                                        onClick={() =>
                                            updateBookingStatus(
                                                booking._id,
                                                'in-progress'
                                            )
                                        }
                                    >
                                        {updatingBookingId === booking._id
                                            ? 'Updating...'
                                            : 'Start Job'}
                                    </button>
                                )}

                                {booking.status === 'in-progress' && (
                                    <button
                                        className="tech-action-button"
                                        disabled={updatingBookingId !== null}
                                        onClick={() =>
                                            updateBookingStatus(
                                                booking._id,
                                                'completed'
                                            )
                                        }
                                    >
                                        {updatingBookingId === booking._id
                                            ? 'Updating...'
                                            : 'Mark as Completed'}
                                    </button>
                                )}

                                {booking.status === 'completed' && (
                                    <p className="tech-completed-message">
                                        ✓ Job Completed
                                    </p>
                                )}

                            </div>

                        ))}

                    </section>

                </main>
            </div>
        </div>
    );
}

export default TechnicianDashboard;
