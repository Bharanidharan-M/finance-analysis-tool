import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import BottomNav from "../components/BottomNav";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const navigate = useNavigate();

  const uploadDocument = async () => {
    if (!file) {
      setMessage("⚠️ Please select a file first");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      setMessage("Uploading...");
      setUploadSuccess(false);

      // ✅ Upload Excel file
      const res = await API.post("/upload/excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Upload response:", res.data);

      setMessage("✅ Upload successful!");
      setUploadSuccess(true);

    } catch (error) {
      console.error("Upload error:", error);
      setMessage("❌ Upload failed — check backend");
      setUploadSuccess(false);
    }
  };

  return (
    <div className="upload-page-container">
      <div className="upload-card-neumorphic">
        <div
          className="drop-zone-neumorphic"
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault();
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              setFile(e.dataTransfer.files[0]);
            }
          }}
        >
          <div className="cloud-icon-neumorphic">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d="M34 28H14C9.58 28 6 24.42 6 20C6 15.87 8.94 12.45 13 12.07C13.01 12.05 13.01 12.03 13.01 12C13.01 6.48 17.49 2 23.01 2C27.36 2 31.01 5.09 31.85 9.19C31.94 9.63 32.37 9.93 32.82 9.87C37.09 9.3 41 12.7 41 17C41 21.42 37.42 25 33 25H32.5" stroke="#A0AEC0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M24 22V14" stroke="#A0AEC0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20 18L24 14L28 18" stroke="#A0AEC0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="drop-zone-text">Drag and drop files</p>
          <label htmlFor="file-upload" className="browse-btn">
            <input
              id="file-upload"
              type="file"
              accept=".xlsx,.xls"
              onChange={e => setFile(e.target.files[0])}
              style={{ display: 'none' }}
            />
            or click to browse
          </label>
          
          {file && (
            <div className="file-info-neumorphic">
              <span className="file-icon">📄</span>
              <span className="file-name">{file.name}</span>
              <button className="remove-btn" title="Remove file" onClick={() => setFile(null)}>×</button>
            </div>
          )}
          
          {file && (
            <button className="upload-pill-btn" onClick={uploadDocument}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              Upload file
            </button>
          )}
        </div>

        {message && (
          <p className={`status-message ${uploadSuccess ? 'success' : 'error'}`}>{message}</p>
        )}

          {/* Bottom navigation: only enable if file is uploaded */}
          <div style={{ height: 80 }} /> {/* Spacer for fixed nav */}
          <BottomNav
            showDashboard={true}
            showAiInsights={true}
            showAskAi={true}
            disableDashboard={!file}
            disableAiInsights={!file}
            disableAskAi={!file}
          />
      </div>
    </div>
  );
}