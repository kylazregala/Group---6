import { Link } from "react-router-dom";

function Home() {
  return (
    <main>
      {/* HERO / DASHBOARD SECTION */}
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

          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Link to="/browse-food" className="primary-btn">
              Explore Food Spots →
            </Link>
            <Link
              to="/register"
              style={{
                padding: "13px 22px",
                color: "#b86b24",
                background: "#fff8ef",
                border: "1.5px solid #b86b24",
                borderRadius: "9px",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              Register
            </Link>
            <Link
              to="/login"
              style={{
                padding: "13px 22px",
                color: "#514a42",
                background: "#fff",
                border: "1.5px solid #ded8ce",
                borderRadius: "9px",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              Login
            </Link>
          </div>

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

      {/* ABOUT SECTION */}
      <section id="about" className="features">
        <div className="section-heading">
          <span>ABOUT KAONTA</span>
          <h2>Built by students, for CTU Danao students.</h2>
          <p>
            KaonTa is a student-driven food discovery platform designed to help
            Technologists locate budget-friendly meals, hidden carenderias, and
            verified student favorites inside and outside CTU Danao Campus.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">₱</div>
            <h3>Budget-Friendly</h3>
            <p>
              Filter meals based on your daily allowance so you never overspend between classes.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3>Landmark-Based</h3>
            <p>
              Easily find stalls inside and outside campus using familiar student landmarks.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✅</div>
            <h3>Student-Verified</h3>
            <p>
              Real "I've Tried This!" confirmations from fellow students help you pick trusted spots.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section
        id="contact"
        style={{
          width: "100%",
          padding: "75px 7%",
          background: "#fffdf9",
          borderTop: "1px solid #eee8df",
        }}
      >
        <div className="section-heading">
          <span>CONTACT US</span>
          <h2>Have questions or suggestions?</h2>
          <p>
            Reach out to the KaonTa development team for inquiries, feedback, or food entry concerns.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">🏫</div>
            <h3>Campus Location</h3>
            <p>
              Cebu Technological University – Danao Campus, Sabang, Danao City, Cebu
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✉️</div>
            <h3>Email Support</h3>
            <p>
              support@kaonta.test
              <br />
              admin@kaonta.test
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>Student Community</h3>
            <p>
              Create an account to submit food spots and help fellow students eat well on a budget.
            </p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="home-cta" style={{ background: "#f7f2e9" }}>
        <h2>Ready to find your next meal?</h2>
        <p>
          Sign up or log in to share your favorite food spots around CTU Danao Campus.
        </p>

        <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "12px" }}>
          <Link to="/browse-food" className="primary-btn">
            Find Food Now →
          </Link>
          <Link
            to="/register"
            style={{
              padding: "14px 25px",
              color: "#b86b24",
              background: "#fff",
              border: "1.5px solid #b86b24",
              borderRadius: "9px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Create Account
          </Link>
          <Link
            to="/login"
            style={{
              padding: "14px 25px",
              color: "#514a42",
              background: "#fff",
              border: "1.5px solid #ded8ce",
              borderRadius: "9px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Login
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;