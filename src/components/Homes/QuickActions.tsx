
import { Link } from "react-router-dom";

function QuickActions() {
  return (
    <section className="home-quick-actions-grid">

      <div className="home-action-card">
        <h3>Budget-Friendly</h3>

        <p>
          Pangita og pagkaon nga sakto sa imong
          allowance kada adlaw.
        </p>

        <Link to="/browse-food">
          Go to Browse Food →
        </Link>
      </div>

      <div className="home-action-card">
        <h3>Share a Spot</h3>

        <p>
          Naa kay nahibaw-an nga lami ug barato nga
          kan-anan? I-post diri.
        </p>

        <Link to="/add-food">
          Add Food Entry →
        </Link>
      </div>

      <div className="home-action-card">
        <h3>About & Contact</h3>

        <p>
          Basaha ang detalye bahin sa KaonTa o
          kontaka ang team sa lahi nga page.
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
