import { useState, useEffect } from "react";
import api from "./api";

const containerStyle = {
  minHeight: "100vh",
  background: "#0b1220",
  fontFamily: "Inter, system-ui, sans-serif",
  display: "flex",
  justifyContent: "center",
  padding: "48px 16px",
};

const appStyle = {
  width: "100%",
  maxWidth: "760px",
};

const cardStyle = {
  background: "#111827",
  padding: "24px",
  borderRadius: "14px",
  border: "1px solid #1f2937",
  boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
  marginBottom: "24px",
  color: "#f9fafb",
};

const titleStyle = {
  textAlign: "center",
  marginBottom: "36px",
  color: "#f9fafb",
  fontSize: "32px",
  fontWeight: "700",
  letterSpacing: "0.3px",
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  marginBottom: "12px",
  borderRadius: "8px",
  border: "1px solid #1f2937",
  background: "#020617",
  color: "#f9fafb",
  fontSize: "14px",
  outline: "none",
};

const buttonStyle = {
  padding: "12px 18px",
  borderRadius: "8px",
  border: "none",
  cursor: "pointer",
  fontWeight: "600",
  fontSize: "14px",
};

const primaryBtn = {
  ...buttonStyle,
  background: "#2563eb",
  color: "#ffffff",
};

const secondaryBtn = {
  ...buttonStyle,
  background: "#374151",
  color: "#f9fafb",
};

const dangerBtn = {
  ...buttonStyle,
  background: "#dc2626",
  color: "#ffffff",
};
const projectItemBtn = {
  width: "100%",
  textAlign: "left",
  padding: "12px 14px",
  marginBottom: "8px",
  borderRadius: "8px",
  border: "1px solid #1f2937",
  background: "#020617",
  color: "#f9fafb",
  cursor: "pointer",
  fontWeight: "500",
};


function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");

  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  const [file, setFile] = useState(null);
  const [documentId, setDocumentId] = useState(null);

  // ---------- AUTH ----------
  const register = async () => {
    if (!email || !password) return alert("Email and password required");
    await api.post("/auth/register", { email, password });
    alert("Registration successful");
  };

  const login = async () => {
    if (!email || !password) return alert("Email and password required");
    const res = await api.post("/auth/login", { email, password });
    setToken(res.data.token);
  };

  const logout = () => {
    setToken("");
    setProjects([]);
    setSelectedProject(null);
    setDocumentId(null);
  };

  // ---------- PROJECTS ----------
  const fetchProjects = async () => {
    const res = await api.get("/projects", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setProjects(res.data);
  };

  const createProject = async () => {
    if (!projectName) return alert("Project name required");
    await api.post(
      "/projects",
      { name: projectName },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setProjectName("");
    fetchProjects();
  };

  // ---------- UPLOAD ----------
  const uploadFile = async () => {
    if (!file || !selectedProject) return alert("Select project and file");

    const formData = new FormData();
    formData.append("file", file);

    const res = await api.post(
      `/documents/projects/${selectedProject.id}/documents`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    setDocumentId(res.data.documentId);
    alert("File uploaded successfully");
  };

  // ---------- EXTRACT ----------
  const extractDocument = async () => {
    if (!documentId) return alert("No document to extract");

    await api.post(
      `/documents/${documentId}/extract`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    alert("Extraction completed");
  };

  useEffect(() => {
    if (token) fetchProjects();
  }, [token]);

  return (
    <div style={containerStyle}>
      <div style={appStyle}>
        <h1 style={titleStyle}>📄 Hackathon Document Processor</h1>

        {!token && (
          <div style={cardStyle}>
            <h3>Authentication</h3>
            <input
              style={inputStyle}
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              style={inputStyle}
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div style={{ display: "flex", gap: "10px" }}>
              <button style={secondaryBtn} onClick={register}>
                Register
              </button>
              <button style={primaryBtn} onClick={login}>
                Login
              </button>
            </div>
          </div>
        )}

        {token && (
          <>
            <div style={cardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <h3 style={{ marginBottom: "12px", color: "#f9fafb" }}>
                  Projects
               </h3>

                <button style={dangerBtn} onClick={logout}>
                  Logout
                </button>
              </div>

              <input
                style={inputStyle}
                placeholder="New project name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
              <button style={primaryBtn} onClick={createProject}>
                Create Project
              </button>

              <div style={{ marginTop: "16px" }}>
  {projects.map((p) => {
    const isActive = selectedProject?.id === p.id;

    return (
      <button
        key={p.id}
        style={{
          ...projectItemBtn,
          background: isActive ? "#1e3a8a" : "#020617",
          borderColor: isActive ? "#3b82f6" : "#1f2937",
        }}
        onClick={() => setSelectedProject(p)}
      >
        {p.name}
      </button>
    );
  })}
</div>

            </div>

            {selectedProject && (
              <div style={cardStyle}>
                <h3>📁 {selectedProject.name}</h3>

                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0])}
                />

                <div style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
                  <button style={primaryBtn} onClick={uploadFile}>
                    Upload Document
                  </button>

                  {documentId && (
                    <button style={secondaryBtn} onClick={extractDocument}>
                      Extract Text
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
