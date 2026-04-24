// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import Landing from "./pages/Landing";
// import Upload from "./pages/Upload";
// import Dashboard from "./pages/Dashboard";
// import AiInsights from "./pages/AiInsights";
// import AskAi from "./pages/AskAi";

// export default function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Landing />} />
//         <Route path="/upload" element={<Upload />} />
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="/ai-insights" element={<AiInsights />} />
//         <Route path="/ask-ai" element={<AskAi />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";

import Landing from "./pages/Landing";
import Upload from "./pages/Upload";
import Dashboard from "./pages/Dashboard";
import AiInsights from "./pages/AiInsights";
import AskAi from "./pages/AskAi";
import About from "./pages/About";
import "./App.css";
import Success from "./pages/Success";
import LoginPage from "./pages/LoginPage";
import AdminUserApprovals from "./pages/AdminUserApprovals";
import AdminDashboard from "./pages/AdminDashboard";
import RejectedPage from "./pages/RejectedPage";

import Header from "./components/Header";
import LoginModal from "./components/LoginModal";
import RegisterModal from "./components/RegisterModal";

export default function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [_, setForceUpdate] = useState(0); // for rerender on logout

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("username");
    setForceUpdate((v) => v + 1); // force rerender
    window.location.href = "/"; // Redirect to landing page
  };

  return (
    <>
      <Header
        onLogin={() => setShowLogin(true)}
        onRegister={() => setShowRegister(true)}
        onLogout={handleLogout}
      />

      {showLogin && (
        <div className="modal-overlay">
          <LoginModal onClose={() => setShowLogin(false)} />
        </div>
      )}

      {showRegister && (
        <div className="modal-overlay">
          <RegisterModal onClose={() => setShowRegister(false)} />
        </div>
      )}

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ai-insights" element={<AiInsights />} />
        <Route path="/ask-ai" element={<AskAi />} />
        <Route path="/about" element={<About />} />
        <Route path="/success" element={<Success />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/approvals" element={<AdminUserApprovals />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/rejected" element={<RejectedPage />} />
      </Routes>
    </>
  );
}