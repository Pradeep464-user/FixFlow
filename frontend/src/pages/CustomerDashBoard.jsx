
import { useState, useEffect } from 'react';
import './CustomerDashBoard.css';

function CustomerDashboard() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // Booking tracking states
    const [bookingNumber, setBookingNumber] = useState('');
    const [bookings, setBookings] = useState([]);
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Loading and error states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Navigation state
    const [activeSection, setActiveSection] = useState('Track Booking');

    // New booking form states
    const [appliance, setAppliance] = useState('');
    const [issueDescription, setIssueDescription] = useState('');
    const [serviceAddress, setServiceAddress] = useState('');
    const [preferredDate, setPreferredDate] = useState('');

    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingMessage, setBookingMessage] = useState('');
    const [bookingError, setBookingError] = useState('');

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

    const statusStepMap = {
        pending: 0,
        assigned: 1,
        'in-progress': 2,
        completed: 3,
        cancelled: -1
    };

    // Fetch customer bookings
    useEffect(() => {
        const fetchMyBookings = async () => {
            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    throw new Error('Please log in again.');
                }

                const response = await fetch(
                    'http://localhost:5000/api/bookings/my-bookings',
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

                const customerBookings = data.bookings || [];

                setBookings(customerBookings);

                if (customerBookings.length > 0) {
                    setSelectedBooking(customerBookings[0]);
                    setBookingNumber(customerBookings[0]._id);
                }

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMyBookings();
    }, []);

    // Navigate between dashboard sections
    const handleNavigation = (label) => {
        setActiveSection(label);
        setBookingMessage('');
        setBookingError('');
        setError('');
    };

    // Track an existing booking
    const handleTrackBooking = () => {
        if (!bookingNumber.trim()) {
            alert('Please enter your booking number');
            return;
        }

        const foundBooking = bookings.find(
            booking =>
                booking._id.toLowerCase() ===
                bookingNumber.trim().toLowerCase()
        );

        if (!foundBooking) {
            alert('Booking not found. Please check your booking number.');
            return;
        }

        setSelectedBooking(foundBooking);
    };

    // Create a new repair booking
    const handleCreateBooking = async (e) => {
        e.preventDefault();

        try {
            setBookingLoading(true);
            setBookingMessage('');
            setBookingError('');

            const token = localStorage.getItem('token');

            if (!token) {
                throw new Error('Please log in again.');
            }

            console.log({
                appliance,
                issueDescription,
                serviceAddress,
                preferredDate
            });

            const response = await fetch(
                'http://localhost:5000/api/bookings',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        appliance,
                        issueDescription,
                        serviceAddress,
                        preferredDate
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to create booking'
                );
            }

            const newBooking = data.booking;

            // Update dashboard without refreshing
            setBookings(previousBookings => [
                newBooking,
                ...previousBookings
            ]);

            setSelectedBooking(newBooking);
            setBookingNumber(newBooking._id);

            // Reset form
            setAppliance('');
            setIssueDescription('');
            setServiceAddress('');
            setPreferredDate('');

            setBookingMessage('Your repair booking was created successfully!');

            // Show the newly created booking
            setActiveSection('Track Booking');

        } catch (err) {
            setBookingError(err.message);
        } finally {
            setBookingLoading(false);
        }
    };

    const currentStatus = selectedBooking?.status || 'pending';

    const currentStep = statusStepMap[currentStatus] ?? -1;

    return (
        <div className="customer-dashboard">

            {/* TOP NAVBAR */}
            <header className="dashboard-header">

                <div className="brand">
                    <span className="brand-fix">Fix</span>
                    <span className="brand-flow">Flow</span>
                </div>

                <div className="header-right">

                    <span className="header-dashboard">
                        Dashboard
                    </span>

                    <span className="notification">♧</span>

                    <div className="profile">

                        <div className="profile-avatar">
                            {(user.name || 'U').charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.name || 'Customer'}</strong>
                            <small>Customer</small>
                        </div>

                        <span className="dropdown">⌄</span>

                    </div>

                </div>

            </header>

            <div className="dashboard-body">

                {/* SIDEBAR */}
                <aside className="sidebar">

                    <nav>

                        {navigation.map(item => (

                            <div
                                key={item.label}
                                onClick={() => handleNavigation(item.label)}
                                className={`sidebar-item ${
                                    activeSection === item.label ? 'active' : ''
                                }`}
                                style={{ cursor: 'pointer' }}
                            >

                                <span className="sidebar-icon">
                                    {item.icon}
                                </span>

                                <span>{item.label}</span>

                            </div>

                        ))}

                    </nav>

                </aside>

                {/* MAIN CONTENT */}
                <main className="dashboard-main">

                    {/* BOOK A REPAIR SECTION */}
                    {activeSection === 'Book a Repair' && (

                        <>
                            <div className="tracking-heading">
                                <h1>Book a Repair</h1>

                                <p>
                                    Tell us about your appliance and repair issue.
                                </p>
                            </div>

                            <section className="tracking-card">

                                <form onSubmit={handleCreateBooking}>

                                    <div className="booking-input">
                                        <label>Appliance</label>

                                        <select
                                            value={appliance}
                                            onChange={e => setAppliance(e.target.value)}
                                            required
                                        >
                                            <option value="">
                                                Select your appliance
                                            </option>

                                            <option value="Washing Machine">
                                                Washing Machine
                                            </option>

                                            <option value="Refrigerator">
                                                Refrigerator
                                            </option>

                                            <option value="Air Conditioner">
                                                Air Conditioner
                                            </option>

                                            <option value="Television">
                                                Television
                                            </option>

                                            <option value="Microwave">
                                                Microwave
                                            </option>

                                            <option value="Other">
                                                Other
                                            </option>

                                        </select>
                                    </div>

                                    <div className="booking-input">
                                        <label>Issue Description</label>

                                        <textarea
                                            value={issueDescription}
                                            onChange={e =>
                                                setIssueDescription(e.target.value)
                                            }
                                            placeholder="Describe the problem with your appliance"
                                            required
                                        />
                                    </div>

                                    <div className="booking-input">
                                        <label>Service Address</label>

                                        <input
                                            type="text"
                                            value={serviceAddress}
                                            onChange={e =>
                                                setServiceAddress(e.target.value)
                                            }
                                            placeholder="Enter your service address"
                                            required
                                        />
                                    </div>

                                    <div className="booking-input">
                                        <label>Preferred Date</label>

                                        <input
                                            type="date"
                                            value={preferredDate}
                                            min={new Date().toLocaleDateString('en-CA')}
                                            onChange={e =>
                                                setPreferredDate(e.target.value)
                                            }
                                            required
                                        />
                                    </div>

                                    {bookingError && (
                                        <p style={{ color: 'red' }}>
                                            {bookingError}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        className="track-button"
                                        disabled={bookingLoading}
                                    >
                                        {bookingLoading
                                            ? 'Creating Booking...'
                                            : 'Submit Booking'}
                                    </button>

                                </form>

                            </section>
                        </>

                    )}

                    {/* TRACK BOOKING SECTION */}
                    {activeSection === 'Track Booking' && (

                        <>

                            <div className="tracking-heading">

                                <h1>Track Your Repair</h1>

                                <p>
                                    Enter your booking number to check status
                                </p>

                            </div>

                            {bookingMessage && (
                                <p style={{ color: 'green' }}>
                                    {bookingMessage}
                                </p>
                            )}

                            {/* BOOKING SEARCH */}
                            <section className="booking-search">

                                <div className="booking-input">

                                    <label>Booking Number</label>

                                    <input
                                        type="text"
                                        value={bookingNumber}
                                        onChange={e =>
                                            setBookingNumber(e.target.value)
                                        }
                                        placeholder="Enter your booking ID"
                                    />

                                </div>

                                <button
                                    className="track-button"
                                    onClick={handleTrackBooking}
                                >
                                    Track Booking
                                </button>

                            </section>

                            {loading && (
                                <p>Loading your bookings...</p>
                            )}

                            {error && (
                                <p>{error}</p>
                            )}

                            {!loading && !error && bookings.length === 0 && (
                                <section className="tracking-card">
                                    <h2>No bookings found</h2>
                                    <p>
                                        You haven't created any repair bookings yet.
                                    </p>
                                </section>
                            )}

                            {/* BOOKING DETAILS */}
                            {!loading && !error && selectedBooking && (

                                <section className="tracking-card">

                                    <div className="booking-card-header">

                                        <h2>
                                            Booking #{selectedBooking._id.slice(-6)}
                                        </h2>

                                        <span className="status-badge">
                                            {selectedBooking.status
                                                .replace('-', ' ')
                                                .toUpperCase()}
                                        </span>

                                    </div>

                                    {/* PROGRESS TRACKER */}
                                    {selectedBooking.status !== 'cancelled' ? (

                                        <div className="progress-tracker">

                                            <div className="progress-line"></div>

                                            {steps.map((step, index) => (

                                                <div
                                                    className="progress-step"
                                                    key={step}
                                                >

                                                    <div
                                                        className={`step-circle ${
                                                            index <= currentStep
                                                                ? 'completed'
                                                                : ''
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

                                    ) : (
                                        <p>This booking has been cancelled.</p>
                                    )}

                                    <div className="booking-divider"></div>

                                    {/* BOOKING INFORMATION */}
                                    <div className="booking-information">

                                        <div className="information-item">

                                            <div className="information-icon device-icon">
                                                ◈
                                            </div>

                                            <div>
                                                <small>Appliance</small>

                                                <strong>
                                                    {selectedBooking.appliance}
                                                </strong>
                                            </div>

                                        </div>

                                        <div className="information-item">

                                            <div className="information-icon service-icon">
                                                🔧
                                            </div>

                                            <div>
                                                <small>Issue</small>

                                                <strong>
                                                    {selectedBooking.issueDescription}
                                                </strong>
                                            </div>

                                        </div>

                                        <div className="information-item">

                                            <div className="information-icon date-icon">
                                                ▣
                                            </div>

                                            <div>
                                                <small>Preferred Date</small>

                                                <strong>
                                                    {new Date(
                                                        selectedBooking.preferredDate
                                                    ).toLocaleDateString('en-IN')}
                                                </strong>
                                            </div>

                                        </div>

                                        <div className="information-item">

                                            <div className="information-icon mode-icon">
                                                🚚
                                            </div>

                                            <div>
                                                <small>Service Address</small>

                                                <strong>
                                                    {selectedBooking.serviceAddress}
                                                </strong>
                                            </div>

                                        </div>

                                    </div>

                                    <div className="booking-divider"></div>

                                    <p>
                                        <strong>Booking ID:</strong>{' '}
                                        {selectedBooking._id}
                                    </p>

                                    <p>
                                        <strong>Technician:</strong>{' '}
                                        {selectedBooking.technician
                                            ? 'Assigned'
                                            : 'Not assigned yet'}
                                    </p>

                                </section>

                            )}

                        </>

                    )}

                    {/* OTHER SECTIONS - TEMPORARY */}
                    {activeSection !== 'Book a Repair' &&
                     activeSection !== 'Track Booking' && (

                        <div className="tracking-heading">
                            <h1>{activeSection}</h1>
                            <p>This section will be connected soon.</p>
                        </div>

                    )}

                </main>

            </div>

        </div>
    );
}

export default CustomerDashboard;
