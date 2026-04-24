import { useNavigate } from "react-router-dom";

export default function RejectedPage() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #7f1d1d 0%, #991b1b 50%, #7f1d1d 100%)",
      color: "white",
      textAlign: "center",
      padding: "20px"
    }}>
      <div style={{
        background: "white",
        color: "#7f1d1d",
        padding: "50px",
        borderRadius: "20px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        maxWidth: "500px",
        width: "100%"
      }}>
        <div style={{
          fontSize: "80px",
          marginBottom: "20px"
        }}>
          ✕
        </div>
        <h1 style={{
          fontSize: "28px",
          marginBottom: "15px",
          fontWeight: "700"
        }}>
          Registration Rejected
        </h1>
        <p style={{
          color: "#64748b",
          fontSize: "16px",
          marginBottom: "30px"
        }}>
          Your registration request has been rejected by the administrator.
        </p>
        
        <div style={{
          background: "#f1f5f9",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "30px"
        }}>
          <h3 style={{
            color: "#1f3c88",
            fontSize: "16px",
            marginBottom: "12px",
            fontWeight: "600"
          }}>
            Contact for Inquiries
          </h3>
          <p style={{
            color: "#475569",
            fontSize: "15px",
            margin: "0"
          }}>
            Email: <a 
              href="mailto:admin@financeanalysis.com" 
              style={{ color: "#1f3c88", textDecoration: "underline" }}
            >
              admin@financeanalysis.com
            </a>
          </p>
          <p style={{
            color: "#475569",
            fontSize: "14px",
            margin: "10px 0 0"
          }}>
            Phone: +1 (555) 123-4567
          </p>
        </div>

        <button
          onClick={() => navigate("/")}
          style={{
            padding: "14px 32px",
            background: "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 100%)",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "transform 0.2s"
          }}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}