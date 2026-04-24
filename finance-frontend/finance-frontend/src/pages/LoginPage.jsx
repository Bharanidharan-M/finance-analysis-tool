import { useNavigate } from "react-router-dom";
import LoginModal from "../components/LoginModal";

export default function LoginPage() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate("/");
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <LoginModal onClose={handleClose} />
      </div>
    </div>
  );
}
