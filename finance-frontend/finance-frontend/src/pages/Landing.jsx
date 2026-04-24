import { useState } from "react";
import { useNavigate } from "react-router-dom";
// import Header from "../components/Header"; // REMOVE this import
import Footer from "../components/Footer";
import LoginModal from "../components/LoginModal";
import RegisterModal from "../components/RegisterModal";
import FeatureCard from "../components/FeatureCard";

export default function Landing() {
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1>Welcome to Finance Analysis Tool</h1>
          <p className="hero-subtitle">
            Upload your financial data, visualize interactive dashboards, and get AI-powered insights instantly.
          </p>
          <button className="primary-btn" onClick={() => setShowLogin(true)}>
            Get Started →
          </button>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <h2 className="section-title">Our Features</h2>
        <div className="features-grid">
          <FeatureCard 
            title="📊 Interactive Dashboard" 
            description="Visualize KPIs, trends, and variance analysis with real-time charts and graphs."
            icon="📊"
          />
          <FeatureCard 
            title="🤖 AI Insights" 
            description="Generate AI-driven financial insights and recommendations from your data."
            icon="🤖"
          />
          <FeatureCard 
            title="💬 Ask AI" 
            description="Ask natural language questions about your financial data and get instant answers."
            icon="💬"
          />
          <FeatureCard 
            title="📁 Upload Documents" 
            description="Upload Excel files with actuals and plan data for comprehensive analysis."
            icon="📁"
          />
        </div>
      </div>

      {/* How It Works Section */}
      <div className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-container">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Upload Data</h3>
            <p>Upload your Excel file with financial data</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>View Dashboard</h3>
            <p>Explore interactive charts and KPIs</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Get Insights</h3>
            <p>Receive AI-powered recommendations</p>
          </div>
        </div>
      </div>

      <Footer />

      {/* Modals */}
      {showLogin && (
        <div className="modal-overlay" onClick={() => setShowLogin(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <LoginModal onClose={() => setShowLogin(false)} />
          </div>
        </div>
      )}

      {showRegister && (
        <div className="modal-overlay" onClick={() => setShowRegister(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <RegisterModal onClose={() => setShowRegister(false)} />
          </div>
        </div>
      )}
    </div>
  );
}