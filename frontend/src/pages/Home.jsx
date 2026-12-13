import '../App.css';

function Home() {
  // Your existing landing page code
  const services = [
    {
      icon: '🧺',
      name: 'Washing Machine',
      description: 'Repair, installation and maintenance'
    },
    {
      icon: '❄️',
      name: 'Refrigerator',
      description: 'Cooling issues and refrigerator repairs'
    },
    {
      icon: '🌬️',
      name: 'Air Conditioner',
      description: 'AC servicing and troubleshooting'
    },
    {
      icon: '🍽️',
      name: 'Microwave',
      description: 'Heating problems and appliance repairs'
    }
  ];

  return (
    <div className="app">

      {/* Contact Bar */}
      <div className="top-bar">
        <span>✉ support@fixflow.com</span>
        <span>☎ +91 98765 43210</span>
      </div>

      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">
          Fix<span>Flow</span>
          <small>REPAIR SERVICES</small>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
        </div>

        <a href="#services" className="nav-button">
          Book a Service
        </a>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR TRUSTED REPAIR PARTNER
          </span>

          <h1>
            Reliable Repairs.
            <br />
            Right at Your <span>Doorstep.</span>
          </h1>

          <p>
            Get your home appliances repaired by trusted
            professionals. Easy scheduling, reliable service
            and hassle-free tracking — all in one place.
          </p>

          <div className="hero-buttons">
            <a href="#services" className="primary-btn">
              Book a Service →
            </a>

            <a href="#how-it-works" className="secondary-btn">
              How It Works
            </a>
          </div>

          <div className="hero-trust">
            <span>✓ Trusted Technicians</span>
            <span>✓ Easy Booking</span>
            <span>✓ Reliable Service</span>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1000"
            alt="Professional repair technician"
          />

          <div className="floating-card">
            <span className="floating-icon"></span>
            <div>
              <strong>Professional Service</strong>
              <small>Repairs you can trust</small>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="services section" id="services">
        <div className="section-heading">
          <span>WHAT WE REPAIR</span>
          <h2>Our Repair Services</h2>
          <p>
            Expert solutions to keep your home appliances
            running smoothly.
          </p>
        </div>

        <div className="service-grid">
          {services.map((service, index) => (
            <div className="service-card" key={index}>
              <div className="service-icon">{service.icon}</div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <a href="#contact">Book Repair →</a>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="how-section section" id="how-it-works">
        <div className="section-heading">
          <span>SIMPLE PROCESS</span>
          <h2>How FixFlow Works</h2>
          <p>Getting your appliance repaired is easier than ever.</p>
        </div>

        <div className="steps">
          <div className="step">
            <div className="step-number">01</div>
            <h3>Book a Service</h3>
            <p>Choose your appliance and describe the problem.</p>
          </div>

          <div className="step">
            <div className="step-number">02</div>
            <h3>Get a Technician</h3>
            <p>Our team assigns a technician for your repair.</p>
          </div>

          <div className="step">
            <div className="step-number">03</div>
            <h3>Track Your Repair</h3>
            <p>Follow your booking until the repair is completed.</p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="about-section section" id="about">
        <div>
          <span className="section-label">ABOUT FIXFLOW</span>
          <h2>Making Home Repairs Simple and Reliable</h2>
          <p>
            FixFlow connects customers with skilled technicians
            to make appliance repair convenient and stress-free.
            From booking to completion, we make the process simple.
          </p>
        </div>

        <div className="about-highlight">
          <h3>One Platform.</h3>
          <h3>Every Repair.</h3>
          <p>Your home appliance service partner.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="contact">
        <h2>Your Appliance Needs Attention?</h2>
        <p>Let FixFlow take care of the repair. Book your service today.</p>
        <a href="#services">Get Started →</a>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="logo">
          Fix<span>Flow</span>
          <small>REPAIR SERVICES</small>
        </div>

        <p>Reliable Repairs. Right at Your Doorstep.</p>

        <p>© 2026 FixFlow. All rights reserved.</p>
      </footer>

    </div>
  );
}


export default Home;