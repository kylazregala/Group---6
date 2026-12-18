
import { Link } from "react-router-dom";

function QuickActions() {
  return (
    <section className="home-quick-actions-grid">

      <div className="home-action-card">
        <h3>Budget-Friendly</h3>

        <p>
          Find meals that fit your daily allowance between classes.
        </p>

        <Link to="/browse-food">
          Go to Browse Food →
        </Link>
      </div>

      <div className="home-action-card">
        <h3>Share a Spot</h3>

        <p>
          Know a great and affordable food spot? Submit a new 
          entry here.
        </p>

        <Link to="/add-food">
          Add Food Entry →
        </Link>
      </div>

      <div className="home-action-card">
        <h3>About & Contact</h3>

        <p>
          Learn more about KaonTa or reach out to the team on
          their dedicated page.
        </p>

        <div className="home-action-links">
          <Link to="/about">About Page →</Link>
          <Link to="/contact">Contact Page →</Link>
        </div>
      </div>

    </section>
  );
}

export default QuickActions;
