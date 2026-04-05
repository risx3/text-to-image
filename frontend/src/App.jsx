import { useState } from "react";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0f0f11",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    padding: "24px",
  },
  card: {
    background: "#1a1a1f",
    border: "1px solid #2a2a32",
    borderRadius: "16px",
    padding: "32px",
    width: "100%",
    maxWidth: "560px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
  },
  title: {
    margin: "0 0 8px",
    fontSize: "24px",
    fontWeight: 700,
    color: "#f0f0f5",
    letterSpacing: "-0.5px",
  },
  subtitle: {
    margin: "0 0 24px",
    fontSize: "14px",
    color: "#666",
  },
  label: {
    display: "block",
    marginBottom: "6px",
    fontSize: "13px",
    fontWeight: 500,
    color: "#aaa",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  textarea: {
    width: "100%",
    minHeight: "96px",
    background: "#0f0f11",
    border: "1px solid #2a2a32",
    borderRadius: "10px",
    padding: "12px",
    color: "#f0f0f5",
    fontSize: "15px",
    resize: "vertical",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    lineHeight: 1.5,
    transition: "border-color 0.15s",
  },
  sliderRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginTop: "16px",
    marginBottom: "16px",
  },
  slider: {
    flex: 1,
    accentColor: "#7c6ef7",
  },
  stepsValue: {
    minWidth: "24px",
    textAlign: "right",
    color: "#f0f0f5",
    fontWeight: 600,
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "13px",
    background: "#7c6ef7",
    border: "none",
    borderRadius: "10px",
    color: "#fff",
    fontSize: "16px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "opacity 0.15s, transform 0.1s",
    letterSpacing: "-0.2px",
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
  imageArea: {
    marginTop: "24px",
    borderRadius: "12px",
    overflow: "hidden",
    background: "#0f0f11",
    border: "1px solid #2a2a32",
    aspectRatio: "1 / 1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  skeleton: {
    width: "100%",
    height: "100%",
    background: "linear-gradient(90deg, #1a1a1f 25%, #222228 50%, #1a1a1f 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.4s infinite",
  },
  placeholder: {
    color: "#444",
    fontSize: "14px",
    textAlign: "center",
    padding: "16px",
  },
  error: {
    marginTop: "12px",
    padding: "10px 14px",
    background: "#2a1212",
    border: "1px solid #5a2020",
    borderRadius: "8px",
    color: "#f07070",
    fontSize: "13px",
  },
  spinner: {
    display: "inline-block",
    width: "14px",
    height: "14px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
    marginRight: "8px",
    verticalAlign: "middle",
  },
};

const globalCss = `
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
textarea:focus {
  border-color: #7c6ef7 !important;
}
button:not(:disabled):hover {
  opacity: 0.9;
  transform: translateY(-1px);
}
`;

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [steps, setSteps] = useState(4);
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleGenerate() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), steps }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Server error ${res.status}`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      // Revoke previous object URL to avoid memory leaks
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      setImageUrl(url);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleGenerate();
    }
  }

  return (
    <>
      <style>{globalCss}</style>
      <div style={styles.page}>
        <div style={styles.card}>
          <h1 style={styles.title}>Text to Image</h1>
          <p style={styles.subtitle}>SDXL-Turbo · runs locally on your hardware</p>

          <label style={styles.label} htmlFor="prompt">
            Prompt
          </label>
          <textarea
            id="prompt"
            style={styles.textarea}
            placeholder="A photorealistic cat astronaut floating in space..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />

          <div style={styles.sliderRow}>
            <label style={{ ...styles.label, margin: 0 }} htmlFor="steps">
              Steps
            </label>
            <input
              id="steps"
              type="range"
              min={1}
              max={8}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              style={styles.slider}
              disabled={loading}
            />
            <span style={styles.stepsValue}>{steps}</span>
          </div>

          <button
            style={{
              ...styles.button,
              ...(loading || !prompt.trim() ? styles.buttonDisabled : {}),
            }}
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
          >
            {loading && <span style={styles.spinner} />}
            {loading ? "Generating…" : "Generate  ⌘↵"}
          </button>

          {error && <div style={styles.error}>{error}</div>}

          {(imageUrl || loading) && (
            <div style={styles.imageArea}>
              {loading && !imageUrl ? (
                <div style={styles.skeleton} />
              ) : (
                <img src={imageUrl} alt="Generated" style={styles.image} />
              )}
            </div>
          )}

          {!imageUrl && !loading && (
            <div style={{ ...styles.imageArea, minHeight: "200px" }}>
              <p style={styles.placeholder}>
                Your generated image will appear here
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
