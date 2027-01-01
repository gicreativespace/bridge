import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./style.css";
import "./role-welcome-typography.css";
import "./shared/design-system/tokens.css";
import "./shared/design-system/components.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unknown application error" };
  }

  componentDidCatch(error) {
    console.error("BRIDGE application error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:"24px",fontFamily:"Arial,sans-serif",background:"#f3f8fb",color:"#18364b"}}>
          <section style={{maxWidth:"440px",textAlign:"center",background:"#fff",padding:"28px",borderRadius:"20px",boxShadow:"0 12px 35px #18364b18"}}>
            <h2>BRIDGE could not start</h2>
            <p>The app encountered an error while opening.</p>
            <pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:"12px",color:"#a33"}}>{this.state.message}</pre>
            <button onClick={() => window.location.reload()} style={{padding:"12px 20px",border:0,borderRadius:"24px",background:"#286f88",color:"#fff"}}>Reload App</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </React.StrictMode>
  );
}

// Remove the earlier development cache so the browser requests the latest app files.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then((registrations) => registrations.forEach((registration) => registration.unregister()))
    .catch((error) => console.warn("Could not clear old service worker:", error));
  if ("caches" in window) {
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("bridge-shell-")).map((key) => caches.delete(key))))
      .catch((error) => console.warn("Could not clear old app cache:", error));
  }
}
