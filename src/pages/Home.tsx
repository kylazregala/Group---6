
import { Link } from "react-router-dom";

function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            AFFORDABLE FOOD DISCOVERY
          </span>

          <h1>
            Gutom ka?
            <br />
            <span>KaonTa!</span>
          </h1>

          <p>
            Discover affordable food spots around CTU Danao
            Campus. Find delicious meals that fit your budget
            and enjoy recommendations from fellow students.
          </p>

          <Link to="/explore" className="primary-btn">
            Explore Food Spots →
          </Link>

          <div className="hero-note">
            <span>Affordable meals</span>
            <span>•</span>
            <span>Student reviews</span>
            <span>•</span>
            <span>Local food spots</span>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.cookjunkie.com/recipes/ab51de26fd2a7dcd30a858eb38995559fcf14970e3eab76ec583856e333e3ec4.jpg"
            alt="Filipino beef tapsilog with garlic rice and fried egg"
          />

          <div className="image-caption">
            <span>Filipino favorites, all in one place.</span>
            <strong>Good food, affordable prices!</strong>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="section-heading">
          <span>WHY KAONTA?</span>
          <h2>Good food within your budget.</h2>
          <p>
            Finding affordable meals around campus is now easier.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">₱</div>
            <h3>Budget-Friendly</h3>
            <p>
              Discover food options based on your daily allowance.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🍛</div>
            <h3>Explore Local Food</h3>
            <p>
              Find nearby eateries and discover different meals.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3>Student Reviews</h3>
            <p>
              Read ratings and reviews shared by fellow students.
            </p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <h2>Ready to find your next meal?</h2>
        <p>
          Explore affordable food spots around CTU Danao Campus.
        </p>

        <Link to="/explore" className="primary-btn">
          Find Food Now →
        </Link>
      </section>
    </main>
  );
}

export default Home;
