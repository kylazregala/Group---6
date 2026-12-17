
import { Link } from "react-router-dom";

function HeroSection() {
  return (
    <section className="home-hero">

      <div className="home-hero-content">
        <span className="hero-label">
          STUDENT FOOD DASHBOARD
        </span>

        <h1>
          Gutom ka? KaonTa!
        </h1>

        <p>
          Discover affordable meals around CTU Danao Campus,
          check student favorites, and manage your food
          entries in one place.
        </p>

        <div className="home-hero-buttons">
          <Link to="/browse-food" className="home-btn-primary">
            Browse Food Spots <span>→</span>
          </Link>
        </div>
      </div>

      <div className="home-hero-image-card">
        <img
          src="https://images.cookjunkie.com/recipes/ab51de26fd2a7dcd30a858eb38995559fcf14970e3eab76ec583856e333e3ec4.jpg"
          alt="Beef tapsilog with garlic rice and fried egg"
        />

        <div className="home-hero-image-caption">
          <strong>
            Budget Meals Around CTU Danao
          </strong>

          <span>
            Student-friendly prices and trusted spots
          </span>
        </div>
      </div>

    </section>
  );
}

export default HeroSection;
