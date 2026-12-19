
import { useState } from 'react';
import './CustomerDashBoard.css';

function CustomerDashboard() {
    const [bookingNumber, setBookingNumber] = useState('');

    const navigation = [
        { icon: '▦', label: 'Dashboard' },
        { icon: '◉', label: 'Track Booking' },
        { icon: '🔧', label: 'Book a Repair' },
        { icon: '⬟', label: 'Warranty' },
        { icon: '♟', label: 'My Profile' }
    ];

    const steps = [
        'Booking Created',
        'Technician Assigned',
        'In Progress',
        'Completed'
    ];

    // Temporary status until backend integration
    const currentStatus = 'assigned';
    const statusStepMap = {
    pending: 0,
    assigned: 1,
    'in-progress': 2,
    completed: 3
};

const currentStep = statusStepMap[currentStatus] ?? -1;

    const handleTrackBooking = () => {
        if (!bookingNumber.trim()) {
            alert('Please enter your booking number');
            return;
        }

        // Backend integration will be added later.
        alert('Booking tracking will be connected soon!');
    };

    return (
        <div className="customer-dashboard">

            {/* TOP NAVBAR */}
            <header className="dashboard-header">
                <div className="brand">
                    <span className="brand-fix">Fix</span><span className="brand-flow">Flow</span>
                    </div>

                <div className="header-right">

                    <span className="header-dashboard">
                        Dashboard
                    </span>

                    <span className="notification">♧</span>

                    <div className="profile">

                        <div className="profile-avatar">
                            P
                        </div>

                        <div>
                            <strong>Pradeep</strong>
                            <small>User</small>
                        </div>

                        <span className="dropdown">⌄</span>

                    </div>

                </div>

            </header>

            <div className="dashboard-body">

                {/* SIDEBAR */}
                <aside className="sidebar">

                    <nav>

                        {navigation.map((item) => (
                            <div
                                key={item.label}
                                className={`sidebar-item ${
                                    item.label === 'Track Booking'
                                        ? 'active'
                                        : ''
                                }`}
                            >

                                <span className="sidebar-icon">
                                    {item.icon}
                                </span>

                                <span>
                                    {item.label}
                                </span>

                            </div>
                        ))}

                    </nav>

                </aside>

                {/* MAIN CONTENT */}
                <main className="dashboard-main">

                    {/* PAGE HEADING */}
                    <div className="tracking-heading">

                        <h1>Track Your Repair</h1>

                        <p>
                            Enter your booking number to check status
                        </p>

                    </div>

                    {/* BOOKING SEARCH */}
                    <section className="booking-search">

                        <div className="booking-input">

                            <label>Booking Number</label>

                            <input
                                type="text"
                                value={bookingNumber}
                                onChange={(e) =>
                                    setBookingNumber(e.target.value)
                                }
                                placeholder="Enter your booking number"
                            />

                        </div>

                        <button
                            className="track-button"
                            onClick={handleTrackBooking}
                        >
                            Track Booking
                        </button>

                    </section>

                    {/* BOOKING DETAILS CARD */}
                    <section className="tracking-card">

                        <div className="booking-card-header">

                            <h2>
                                {bookingNumber.trim()
                                    ? bookingNumber
                                    : 'Booking Details'}
                            </h2>

                            <span className="status-badge">
                                CONFIRMED
                            </span>

                        </div>

                        {/* PROGRESS TRACKER */}
                        <div className="progress-tracker">

                            <div className="progress-line"></div>

                            {steps.map((step, index) => (
                                <div
                                    className="progress-step"
                                    key={step}
                                >

                                    <div
                                        className={`step-circle ${
                                            index <= currentStep ? 'completed' : ''
                                        }`}
                                    >
                                        {index < currentStep
                                            ? '✓'
                                            : index + 1}
                                    </div>

                                    <span>{step}</span>

                                </div>
                            ))}

                        </div>

                        <div className="booking-divider"></div>

                        {/* BOOKING INFORMATION */}
                        <div className="booking-information">

                            {/* DEVICE */}
                            <div className="information-item">

                                <div className="information-icon device-icon">
                                    ◈
                                </div>

                                <div>
                                    <small>Device</small>

                                    <strong>
                                        ONEPLUS 19R oneplus:234
                                    </strong>
                                </div>

                            </div>

                            {/* SERVICE */}
                            <div className="information-item">

                                <div className="information-icon service-icon">
                                    🔧
                                </div>

                                <div>
                                    <small>Service</small>

                                    <strong>Front screen</strong>

                                    <span>Est: 2Hours</span>
                                </div>

                            </div>

                            {/* DATE AND TIME */}
                            <div className="information-item">

                                <div className="information-icon date-icon">
                                    ▣
                                </div>

                                <div>
                                    <small>Date &amp; Time</small>

                                    <strong>15/02/2026</strong>

                                    <span>13:30</span>
                                </div>

                            </div>

                            {/* SERVICE MODE */}
                            <div className="information-item">

                                <div className="information-icon mode-icon">
                                    🚚
                                </div>

                                <div>
                                    <small>Mode</small>

                                    <strong>Onsite</strong>
                                </div>

                            </div>

                        </div>

                    </section>

                </main>

            </div>

        </div>
    );
}

export default CustomerDashboard;
