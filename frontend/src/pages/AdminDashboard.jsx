
import { useState } from 'react';
import './AdminDashboard.css';

function AdminDashboard() {
    const [activeSection, setActiveSection] = useState('Overview');

    const adminName = 'Admin';

    // Illustrative data - API integration comes later
    const stats = [
        { title: 'Total Bookings', value: '12', icon: '▣' },
        { title: 'Pending Bookings', value: '5', icon: '◷' },
        { title: 'Active Jobs', value: '4', icon: '🔧' },
        { title: 'Technicians', value: '6', icon: '♙' }
    ];

    const bookings = [
        {
            id: '6b2bee48e5681e13b378c5b9',
            customer: 'Praveen',
            appliance: 'Air Conditioner',
            issue: 'Automatically switches off after 30 minutes',
            date: '26 Dec 2026',
            status: 'pending'
        },
        {
            id: '6b2be6e59ba790b6868fec53',
            customer: 'Praveen',
            appliance: 'Washing Machine',
            issue: 'Not draining water',
            date: '23 Dec 2026',
            status: 'pending'
        },
        {
            id: '6b144b4270404df28457b155',
            customer: 'Praveen',
            appliance: 'Washing Machine',
            issue: 'Not draining water',
            date: '10 Dec 2026',
            status: 'completed'
        }
    ];

    const technicians = [
        {
            name: 'Pradeep',
            skill: 'Washing Machine',
            activeJobs: 2,
            capacity: 4,
            availability: 'Available'
        },
        {
            name: 'Technician B',
            skill: 'Air Conditioner',
            activeJobs: 3,
            capacity: 4,
            availability: 'Available'
        },
        {
            name: 'Technician C',
            skill: 'Refrigerator',
            activeJobs: 4,
            capacity: 4,
            availability: 'At Capacity'
        }
    ];

    const navigation = [
        { name: 'Overview', icon: '▦' },
        { name: 'Bookings', icon: '▣' },
        { name: 'Technicians', icon: '♙' },
        { name: 'Assignments', icon: '⇄' },
        { name: 'Reports', icon: '▥' }
    ];

    const renderOverview = () => (
        <>
            <div className="admin-heading">
                <h1>Dashboard Overview</h1>
                <p>Monitor your repair services and manage operations.</p>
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

                {bookings.slice(0, 3).map((booking) => (
                    <div className="admin-recent-booking" key={booking.id}>
                        <div>
                            <strong>{booking.appliance}</strong>
                            <p>{booking.customer} · {booking.date}</p>
                        </div>

                        <span className={`admin-status ${booking.status}`}>
                            {booking.status}
                        </span>
                    </div>
                ))}
            </div>

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>Technician Workload</h2>
                        <p>Overview of current active jobs</p>
                    </div>

                    <button
                        className="admin-outline-button"
                        onClick={() => setActiveSection('Technicians')}
                    >
                        View All
                    </button>
                </div>

                {technicians.map((technician) => (
                    <div className="admin-workload" key={technician.name}>
                        <div className="admin-workload-info">
                            <strong>{technician.name}</strong>
                            <span>
                                {technician.activeJobs}/{technician.capacity} jobs
                            </span>
                        </div>

                        <div className="admin-progress">
                            <div
                                style={{
                                    width: `${(technician.activeJobs / technician.capacity) * 100}%`
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </>
    );

    const renderBookings = () => (
        <>
            <div className="admin-heading">
                <h1>Booking Management</h1>
                <p>View and monitor all customer repair requests.</p>
            </div>

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>All Bookings</h2>
                        <p>Customer booking records</p>
                    </div>

                    <span className="admin-count">
                        {bookings.length} Records
                    </span>
                </div>

                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Booking ID</th>
                                <th>Customer</th>
                                <th>Appliance</th>
                                <th>Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {bookings.map((booking) => (
                                <tr key={booking.id}>
                                    <td>#{booking.id.slice(-6)}</td>
                                    <td>{booking.customer}</td>
                                    <td>{booking.appliance}</td>
                                    <td>{booking.date}</td>
                                    <td>
                                        <span className={`admin-status ${booking.status}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );

    const renderTechnicians = () => (
        <>
            <div className="admin-heading">
                <h1>Technician Management</h1>
                <p>Monitor technician skills, availability and workload.</p>
            </div>

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>Technician Directory</h2>
                        <p>Technician capacity is currently set to 4 active jobs.</p>
                    </div>
                </div>

                {technicians.map((technician) => (
                    <div className="admin-technician-card" key={technician.name}>
                        <div className="admin-technician-avatar">
                            {technician.name.charAt(0)}
                        </div>

                        <div className="admin-technician-details">
                            <strong>{technician.name}</strong>
                            <p>Skill: {technician.skill}</p>
                            <p>
                                Active jobs: {technician.activeJobs}/{technician.capacity}
                            </p>
                        </div>

                        <span className={`admin-status ${
                            technician.availability === 'Available'
                                ? 'available'
                                : 'capacity'
                        }`}>
                            {technician.availability}
                        </span>
                    </div>
                ))}
            </div>
        </>
    );

    const renderAssignments = () => (
        <>
            <div className="admin-heading">
                <h1>Smart Assignment Center</h1>
                <p>Review technician recommendations before assigning repair jobs.</p>
            </div>

            <div className="admin-content-card">
                <div className="admin-card-header">
                    <div>
                        <h2>Pending Assignments</h2>
                        <p>Bookings waiting for technician allocation.</p>
                    </div>

                    <span className="admin-count">2 Pending</span>
                </div>

                <div className="admin-assignment-card">
                    <div className="admin-assignment-top">
                        <div>
                            <span className="admin-booking-id">
                                Booking #78c5b9
                            </span>
                            <h3>Air Conditioner Repair</h3>
                            <p>Automatically switches off after 30 minutes</p>
                        </div>

                        <span className="admin-status pending">Pending</span>
                    </div>

                    <div className="admin-assignment-details">
                        <span>Customer: Praveen</span>
                        <span>Preferred date: 26 Dec 2026</span>
                    </div>

                    <div className="admin-recommendation">
                        <span className="admin-recommendation-label">
                            Suggested technician
                        </span>

                        <h3>Recommendation will appear here</h3>

                        <p>
                            Eligibility will be evaluated using skills,
                            availability, active workload and service area.
                        </p>

                        <button
                            className="admin-primary-button"
                            disabled
                        >
                            Assignment engine coming next
                        </button>
                    </div>
                </div>
            </div>
        </>
    );

    const renderReports = () => (
        <>
            <div className="admin-heading">
                <h1>Reports & Performance</h1>
                <p>Monitor service completion and technician performance.</p>
            </div>

            <div className="admin-content-card">
                <h2>Reports</h2>
                <p className="admin-placeholder">
                    Booking analytics, completion rates and technician
                    performance reports will be added here.
                </p>
            </div>
        </>
    );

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

    return (
        <div className="admin-dashboard">

            {/* HEADER */}
            <header className="admin-header">
                <div className="admin-brand">
                    <span className="admin-brand-fix">Fix</span>
                    <span className="admin-brand-flow">Flow</span>
                </div>

                <div className="admin-profile">
                    <div className="admin-avatar">A</div>

                    <div>
                        <strong>{adminName}</strong>
                        <small>Administrator</small>
                    </div>
                </div>
            </header>

            {/* BODY */}
            <div className="admin-body">

                {/* SIDEBAR */}
                <aside className="admin-sidebar">
                    <div className="admin-sidebar-title">
                        ADMIN MENU
                    </div>

                    <nav>
                        {navigation.map((item) => (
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
                    {renderContent()}
                </main>

            </div>
        </div>
    );
}

export default AdminDashboard;
