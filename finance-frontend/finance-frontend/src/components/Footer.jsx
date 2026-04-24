import { useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("access_token"));
  const featureRedirect = (path) => {
    if (isLoggedIn) {
      navigate(path);
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="footer">
      <div className="footer-content">

        <div className="footer-section">
          <h4>Features</h4>
          <p onClick={() => featureRedirect("/login")} style={{cursor: 'pointer'}}>Upload Financial Data</p>
          <p onClick={() => featureRedirect("/login")} style={{cursor: 'pointer'}}>Interactive Dashboards</p>
          <p onClick={() => featureRedirect("/login")} style={{cursor: 'pointer'}}>AI-driven Insights</p>
          <p onClick={() => featureRedirect("/login")} style={{cursor: 'pointer'}}>Ask AI</p>
        </div>

        <div className="footer-section">
          <h4>About Us</h4>
          <p onClick={() => navigate("/about")} style={{cursor: 'pointer'}}>Our Story</p>
          <p onClick={() => navigate("/about")} style={{cursor: 'pointer'}}>Team</p>
        </div>

        <div className="footer-section">
          <h4>Contact Us</h4>
          <p>Email: finance.analytics@projectmail.com</p>
          <p>Support: support@projectmail.com</p>
        </div>

      </div>
    </div>
  );
}
