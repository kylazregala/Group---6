
import { Link } from "react-router-dom";
import { Search, MapPin, Wallet } from "lucide-react";

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            AFFORDABLE FOOD AROUND CTU DANAO
          </span>

          <h1>
            Gutom ka? <br />
            <span>KaonTa!</span>
          </h1>

          <p>
            Discover affordable meals and local eateries
            around CTU Danao Campus. Find food that fits
            your budget and your cravings.
          </p>

          <Link to="/explore" className="primary-button">
            Explore Food <Search size={18} />
          </Link>

          <div className="hero-benefits">
            <span><Wallet size={17} /> Budget-friendly</span>
            <span><MapPin size={17} /> Near campus</span>
          </div>
        </div>

        <div className="hero-image">
          <div className="food-image-placeholder">
            <span>🍛</span>
            <h3>Good food, sulit prices!</h3>
            <p>Discover your next favorite meal.</p>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading">
          <span className="eyebrow">WHY KAONTA?</span>
          <h2>Find food that fits your budget.</h2>
          <p>
            Make choosing your next meal easier and more convenient.
          </p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <span className="feature-icon">💰</span>
            <h3>Affordable Meals</h3>
            <p>
              Find meals based on your available daily allowance.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-icon">🍽️</span>
            <h3>Food Choices</h3>
            <p>
              Explore silog meals, rice meals, snacks, and more.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-icon">⭐</span>
            <h3>Student Reviews</h3>
            <p>
              Read feedback and ratings from fellow students.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}

export default Home;
