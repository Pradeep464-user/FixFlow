import './Navbar.css';

function Navbar() {
  return (
    <nav>
      <h2>FixFlow</h2>

      <div>
        <a href="/">Home</a>
        <a href="#services">Services</a>
        <a href="#about">About Us</a>
        <a href="#contact">Contact</a>
      </div>

      <button>Login</button>
    </nav>
  )
}

export default Navbar