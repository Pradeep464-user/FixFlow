
import { useState, useEffect } from 'react';
import './AdminDashboard.css';
import ProfileDropdown from '../components/ProfileDropdown';

function AdminDashboard() {
    const [activeSection, setActiveSection] = useState('Overview');

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [pendingTechnicians, setPendingTechnicians] = useState([]);
    const [approvalLoading, setApprovalLoading] = useState(true);
    const [approvalError, setApprovalError] = useState('');
    const [processingId, setProcessingId] = useState(null);

    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    

    // =====================================
    // FETCH BOOKINGS
    // =====================================

    useEffect(() => {
        let isMounted = true;

        const fetchBookings = async () => {
            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    throw new Error('Admin token not found. Please login again.');
                }

                const response = await fetch(
                    'http://localhost:5000/api/bookings/all',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to fetch bookings');
                }

                if (isMounted) {
                    setBookings(data.bookings || []);
                    setError('');
                    setLastUpdated(new Date());
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchBookings();

        const interval = setInterval(fetchBookings, 10000);

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, []);

    // =====================================
    // FETCH PENDING TECHNICIANS
    // =====================================

    useEffect(() => {
        let isMounted = true;

        const fetchPendingTechnicians = async () => {
            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    throw new Error('Admin token not found. Please login again.');
                }

                const response = await fetch(
                    'http://localhost:5000/api/auth/pending-technicians',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Unable to fetch pending technicians'
                    );
                }

                if (isMounted) {
                    setPendingTechnicians(data.technicians || []);
                    setApprovalError('');
                }
            } catch (err) {
                if (isMounted) {
                    setApprovalError(err.message);
                }
            } finally {
                if (isMounted) {
                    setApprovalLoading(false);
                }
            }
        };

        fetchPendingTechnicians();

        const interval = setInterval(fetchPendingTechnicians, 10000);

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, []);

    // =====================================
    // MANUAL REFRESH
    // =====================================

    const handleRefresh = async () => {
        try {
            setRefreshing(true);

            const token = localStorage.getItem('token');

            if (!token) {
                throw new Error('Admin token not found. Please login again.');
            }

            const [bookingResponse, technicianResponse] = await Promise.all([
                fetch('http://localhost:5000/api/bookings/all', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),

                fetch('http://localhost:5000/api/auth/pending-technicians', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ]);

            const bookingData = await bookingResponse.json();
            const technicianData = await technicianResponse.json();

            if (!bookingResponse.ok) {
                throw new Error(
                    bookingData.message || 'Unable to refresh bookings'
                );
            }

            if (!technicianResponse.ok) {
                throw new Error(
                    technicianData.message || 'Unable to refresh technicians'
                );
            }

            setBookings(bookingData.bookings || []);
            setPendingTechnicians(technicianData.technicians || []);

            setError('');
            setApprovalError('');
            setLastUpdated(new Date());
        } catch (err) {
            setError(err.message);
        } finally {
            setRefreshing(false);
        }
    };

    // =====================================
    // APPROVE / REJECT TECHNICIAN
    // =====================================

    const handleTechnicianApproval = async (technicianId, status) => {
        const action = status === 'approved' ? 'approve' : 'reject';

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this technician?`
        );

        if (!confirmed) return;

        try {
            setProcessingId(technicianId);
            setApprovalError('');

            const token = localStorage.getItem('token');

            if (!token) {
                throw new Error('Admin token not found. Please login again.');
            }

            const response = await fetch(
                `http://localhost:5000/api/auth/technicians/${technicianId}/approval`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to update technician'
                );
            }

            setPendingTechnicians(previousTechnicians =>
                previousTechnicians.filter(
                    technician => technician._id !== technicianId
                )
            );

            window.alert(data.message);
        } catch (err) {
            setApprovalError(err.message);
        } finally {
            setProcessingId(null);
        }
    };

    // =====================================
    // BOOKING STATISTICS
    // =====================================

    const totalBookings = bookings.length;

    const pendingBookings = bookings.filter(
        booking => booking.status === 'pending'
    ).length;

    const activeJobs = bookings.filter(
        booking =>
            booking.status === 'assigned' ||
            booking.status === 'in-progress'
    ).length;

    const completedBookings = bookings.filter(
        booking => booking.status === 'completed'
    ).length;

    const cancelledBookings = bookings.filter(
        booking => booking.status === 'cancelled'
    ).length;

    // =====================================
    // TECHNICIAN WORKLOAD
    // =====================================

    const technicianWorkload = bookings.reduce((result, booking) => {
        if (
            booking.technician &&
            (
                booking.status === 'assigned' ||
                booking.status === 'in-progress'
            )
        ) {
            const technicianId = booking.technician._id;

            if (!result[technicianId]) {
                result[technicianId] = {
                    id: technicianId,
                    name: booking.technician.name,
                    email: booking.technician.email,
                    activeJobs: 0
                };
            }

            result[technicianId].activeJobs++;
        }

        return result;
    }, {});

    const technicians = Object.values(technicianWorkload);

    // =====================================
    // FORMAT DATE
    // =====================================

    const formatDate = (date) => {
        if (!date) return 'Not provided';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // =====================================
    // DASHBOARD STATISTICS
    // =====================================

    const stats = [
        {
            title: 'Total Bookings',
            value: totalBookings,
            icon: '▣'
        },
        {
            title: 'Pending Bookings',
            value: pendingBookings,
            icon: '◷'
        },
        {
            title: 'Active Jobs',
            value: activeJobs,
            icon: '🔧'
        },
        {
            title: 'Technicians with Active Jobs',
            value: technicians.length,
            icon: '♙'
        }
    ];

    // =====================================
    // NAVIGATION
    // =====================================

    const navigation = [
        { name: 'Overview', icon: '▦' },
        { name: 'Bookings', icon: '▣' },
        { name: 'Technicians', icon: '♙' },
        { name: 'Assignments', icon: '⇄' },
        { name: 'Reports', icon: '▥' }
    ];

    // =====================================
    // LOADING STATE
    // =====================================

    if (loading) {
        return (
            <div className="admin-dashboard">
                <div className="admin-main">
                    <h2>Loading Admin Dashboard...</h2>
                    <p>Fetching booking information from FixFlow.</p>
                </div>
            </div>
        );
    }

    // =====================================
    // OVERVIEW
    // =====================================

    const renderOverview = () => (
        <>
            <div className="admin-heading">
                <h1>Dashboard Overview</h1>
                <p>
                    Monitor your repair services and manage operations.
                </p>
            </div>

            <div className="admin-stats">
                {stats.map((stat, index) => (
                    <div className="admin-stat-card" key={index}>
                        <div className="admin-stat-top">
                            <span>{stat.title}</span>
                            <div className="admin-stat-icon">
                                {stat.icon}
                            </div>
                        </div>
                        <h2>{stat.value}</h2>
                    </div>
                ))}
            </div>

            {/* RECENT BOOKINGS */}

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>Recent Bookings</h2>
                        <p>Latest customer repair requests</p>
                    </div>

                    <button
                        className="admin-outline-button"
                        onClick={() => setActiveSection('Bookings')}
                    >
                        View All
                    </button>
                </div>

                {bookings.length === 0 ? (
                    <p className="admin-placeholder">
                        No bookings available.
                    </p>
                ) : (
                    [...bookings]
                        .sort(
                            (a, b) =>
                                new Date(b.createdAt) -
                                new Date(a.createdAt)
                        )
                        .slice(0, 5)
                        .map(booking => (
                            <div
                                className="admin-recent-booking"
                                key={booking._id}
                            >
                                <div>
                                    <strong>{booking.appliance}</strong>
                                    <p>
                                        {booking.customer?.name || 'Unknown Customer'}
                                        {' · '}
                                        {formatDate(booking.createdAt)}
                                    </p>
                                </div>

                                <span className={`admin-status ${booking.status}`}>
                                    {booking.status}
                                </span>
                            </div>
                        ))
                )}
            </div>

            {/* TECHNICIAN WORKLOAD */}

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>Technician Workload</h2>
                        <p>Active jobs based on current assignments</p>
                    </div>

                    <button
                        className="admin-outline-button"
                        onClick={() => setActiveSection('Technicians')}
                    >
                        View All
                    </button>
                </div>

                {technicians.length === 0 ? (
                    <p className="admin-placeholder">
                        No technicians currently have active assignments.
                    </p>
                ) : (
                    technicians.map(technician => (
                        <div
                            className="admin-workload"
                            key={technician.id}
                        >
                            <div className="admin-workload-info">
                                <strong>{technician.name}</strong>
                                <span>
                                    {technician.activeJobs} active jobs
                                </span>
                            </div>

                            <div className="admin-progress">
                                <div
                                    style={{
                                        width: `${Math.min(
                                            (technician.activeJobs / 4) * 100,
                                            100
                                        )}%`
                                    }}
                                />
                            </div>
                        </div>
                    ))
                )}
            </div>
        </>
    );

    // =====================================
    // BOOKINGS
    // =====================================

    const renderBookings = () => (
        <>
            <div className="admin-heading">
                <h1>Booking Management</h1>
                <p>
                    View and monitor all customer repair requests.
                </p>
            </div>

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>All Bookings</h2>
                        <p>Live customer booking records</p>
                    </div>

                    <span className="admin-count">
                        {bookings.length} Records
                    </span>
                </div>

                {bookings.length === 0 ? (
                    <p className="admin-placeholder">
                        No bookings found.
                    </p>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Booking ID</th>
                                    <th>Customer</th>
                                    <th>Appliance</th>
                                    <th>Preferred Date</th>
                                    <th>Technician</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {bookings.map(booking => (
                                    <tr key={booking._id}>
                                        <td>
                                            #{booking._id.slice(-6)}
                                        </td>

                                        <td>
                                            {booking.customer?.name || 'Unknown'}
                                        </td>

                                        <td>{booking.appliance}</td>

                                        <td>
                                            {formatDate(booking.preferredDate)}
                                        </td>

                                        <td>
                                            {booking.technician?.name || 'Not Assigned'}
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-status ${booking.status}`}
                                            >
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );

    // =====================================
    // TECHNICIANS
    // =====================================

    const renderTechnicians = () => (
        <>
            <div className="admin-heading">
                <h1>Technician Management</h1>
                <p>
                    Review technician registrations and monitor active repair jobs.
                </p>
            </div>

            {/* PENDING TECHNICIAN APPROVALS */}

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>Pending Approval Requests</h2>
                        <p>Review newly registered technicians</p>
                    </div>

                    <span className="admin-count">
                        {pendingTechnicians.length} Pending
                    </span>
                </div>

                {approvalError && (
                    <div className="admin-approval-error">
                        {approvalError}
                    </div>
                )}

                {approvalLoading ? (
                    <p className="admin-placeholder">
                        Loading technician requests...
                    </p>
                ) : pendingTechnicians.length === 0 ? (
                    <p className="admin-placeholder">
                        No pending technician approvals.
                    </p>
                ) : (
                    pendingTechnicians.map(technician => (
                        <div
                            className="admin-technician-card"
                            key={technician._id}
                        >
                            <div className="admin-technician-avatar">
                                {technician.name?.charAt(0).toUpperCase()}
                            </div>

                            <div className="admin-technician-details">
                                <strong>{technician.name}</strong>
                                <p>{technician.email}</p>
                                <p>Awaiting admin approval</p>
                            </div>

                            <span className="admin-status pending">
                                Pending
                            </span>

                            <div className="admin-approval-actions">
                                <button
                                    className="admin-approve-button"
                                    disabled={processingId === technician._id}
                                    onClick={() =>
                                        handleTechnicianApproval(
                                            technician._id,
                                            'approved'
                                        )
                                    }
                                >
                                    {processingId === technician._id
                                        ? 'Processing...'
                                        : 'Approve'}
                                </button>

                                <button
                                    className="admin-reject-button"
                                    disabled={processingId === technician._id}
                                    onClick={() =>
                                        handleTechnicianApproval(
                                            technician._id,
                                            'rejected'
                                        )
                                    }
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* TECHNICIAN WORKLOAD */}

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>Technician Workload</h2>
                        <p>Maximum active job capacity: 4</p>
                    </div>
                </div>

                {technicians.length === 0 ? (
                    <p className="admin-placeholder">
                        No active technician assignments found.
                    </p>
                ) : (
                    technicians.map(technician => (
                        <div
                            className="admin-technician-card"
                            key={technician.id}
                        >
                            <div className="admin-technician-avatar">
                                {technician.name?.charAt(0).toUpperCase()}
                            </div>

                            <div className="admin-technician-details">
                                <strong>{technician.name}</strong>
                                <p>{technician.email}</p>
                                <p>
                                    Active jobs: {technician.activeJobs}/4
                                </p>
                            </div>

                            <span
                                className={`admin-status ${
                                    technician.activeJobs < 4
                                        ? 'available'
                                        : 'capacity'
                                }`}
                            >
                                {technician.activeJobs < 4
                                    ? 'Within Capacity'
                                    : 'At Capacity'}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </>
    );

    // =====================================
    // ASSIGNMENTS
    // =====================================

    const renderAssignments = () => {
        const pending = bookings.filter(
            booking => booking.status === 'pending'
        );

        return (
            <>
                <div className="admin-heading">
                    <h1>Smart Assignment Center</h1>
                    <p>
                        Review bookings awaiting technician assignment.
                    </p>
                </div>

                <div className="admin-content-card">
                    <div className="admin-card-header">
                        <div>
                            <h2>Pending Assignments</h2>
                            <p>
                                Bookings waiting for technician allocation.
                            </p>
                        </div>

                        <span className="admin-count">
                            {pending.length} Pending
                        </span>
                    </div>

                    {pending.length === 0 ? (
                        <p className="admin-placeholder">
                            No pending bookings.
                        </p>
                    ) : (
                        pending.map(booking => (
                            <div
                                className="admin-assignment-card"
                                key={booking._id}
                            >
                                <div className="admin-assignment-top">
                                    <div>
                                        <span className="admin-booking-id">
                                            Booking #{booking._id.slice(-6)}
                                        </span>

                                        <h3>{booking.appliance} Repair</h3>

                                        <p>{booking.issueDescription}</p>
                                    </div>

                                    <span className="admin-status pending">
                                        Pending
                                    </span>
                                </div>

                                <div className="admin-assignment-details">
                                    <span>
                                        Customer: {booking.customer?.name || 'Unknown'}
                                    </span>

                                    <span>
                                        Preferred date: {formatDate(booking.preferredDate)}
                                    </span>

                                    <span>
                                        Address: {booking.serviceAddress}
                                    </span>
                                </div>

                                <div className="admin-recommendation">
                                    <span className="admin-recommendation-label">
                                        Technician Recommendation
                                    </span>

                                    <h3>
                                        Recommendation engine not connected yet
                                    </h3>

                                    <p>
                                        Technician recommendations will be
                                        calculated using appliance skills,
                                        availability and active workload.
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </>
        );
    };

    // =====================================
    // REPORTS
    // =====================================

    const renderReports = () => (
        <>
            <div className="admin-heading">
                <h1>Reports & Performance</h1>
                <p>
                    Monitor booking status and service performance.
                </p>
            </div>

            <div className="admin-stats">
                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span>Completed</span>
                    </div>
                    <h2>{completedBookings}</h2>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span>Cancelled</span>
                    </div>
                    <h2>{cancelledBookings}</h2>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span>Active Jobs</span>
                    </div>
                    <h2>{activeJobs}</h2>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span>Pending</span>
                    </div>
                    <h2>{pendingBookings}</h2>
                </div>
            </div>

            <div className="admin-content-card">
                <h2>Booking Summary</h2>

                <p className="admin-placeholder">
                    Total bookings: {totalBookings}
                </p>

                <p className="admin-placeholder">
                    Completed bookings: {completedBookings}
                </p>

                <p className="admin-placeholder">
                    Cancelled bookings: {cancelledBookings}
                </p>
            </div>
        </>
    );

    // =====================================
    // RENDER CONTENT
    // =====================================

    const renderContent = () => {
        switch (activeSection) {
            case 'Overview':
                return renderOverview();

            case 'Bookings':
                return renderBookings();

            case 'Technicians':
                return renderTechnicians();

            case 'Assignments':
                return renderAssignments();

            case 'Reports':
                return renderReports();

            default:
                return renderOverview();
        }
    };

    // =====================================
    // MAIN DASHBOARD
    // =====================================

    return (
        <div className="admin-dashboard">

            {/* HEADER */}

            <header className="admin-header">
                <div className="admin-brand">
                    <span className="admin-brand-fix">Fix</span>
                    <span className="admin-brand-flow">Flow</span>
                </div>

                <ProfileDropdown />
                
            </header>

            {/* BODY */}

            <div className="admin-body">

                {/* SIDEBAR */}

                <aside className="admin-sidebar">
                    <div className="admin-sidebar-title">
                        ADMIN MENU
                    </div>

                    <nav>
                        {navigation.map(item => (
                            <button
                                key={item.name}
                                className={`admin-nav-item ${
                                    activeSection === item.name ? 'active' : ''
                                }`}
                                onClick={() => setActiveSection(item.name)}
                            >
                                <span>{item.icon}</span>
                                {item.name}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* MAIN CONTENT */}

                <main className="admin-main">
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '10px',
                            marginBottom: '20px'
                        }}
                    >
                        <small style={{ color: '#8293A8' }}>
                            {lastUpdated
                                ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
                                : 'Waiting for data...'}
                        </small>

                        <button
                            className="admin-outline-button"
                            onClick={handleRefresh}
                            disabled={refreshing}
                        >
                            {refreshing ? 'Refreshing...' : '↻ Refresh'}
                        </button>
                    </div>

                    {error && (
                        <div
                            style={{
                                padding: '12px',
                                marginBottom: '20px',
                                borderRadius: '8px',
                                background: '#FDECEC',
                                color: '#D14B4B',
                                fontSize: '13px'
                            }}
                        >
                            {error}
                        </div>
                    )}

                    {renderContent()}
                </main>
            </div>
        </div>
    );
}

export default AdminDashboard;
