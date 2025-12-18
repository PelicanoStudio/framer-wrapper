import { framer, CustomCode, PublishInfo, useIsAllowedTo } from "framer-plugin";
import { useState, useEffect, useCallback } from "react";
import { injectBridge, getBridgeStatus, BridgeStatus } from "./utils/bridge";
import { 
  createOverridesFile, 
  getOverridesStatus, 
  OverridesStatus,
} from "./utils/overrides";
import "./App.css";

// Initialize the plugin UI
framer.showUI({
  position: "top right",
  width: 320,
  height: 480,
  minWidth: 280,
  minHeight: 400,
  resizable: true,
});

// ============================================
// Custom Hooks
// ============================================

function useCustomCode() {
  const [customCode, setCustomCode] = useState<CustomCode | null>(null);

  useEffect(() => {
    return framer.subscribeToCustomCode(setCustomCode);
  }, []);

  return customCode;
}

function usePublishInfo() {
  const [publishInfo, setPublishInfo] = useState<PublishInfo | null>(null);

  useEffect(() => {
    return framer.subscribeToPublishInfo(setPublishInfo);
  }, []);

  return publishInfo;
}

function useBridgeStatus() {
  const [status, setStatus] = useState<BridgeStatus>({
    installed: false,
    disabled: false,
    html: null,
  });
  const customCode = useCustomCode();

  useEffect(() => {
    getBridgeStatus().then(setStatus);
  }, [customCode]);

  return status;
}

function useOverridesStatus() {
  const [status, setStatus] = useState<OverridesStatus>({
    installed: false,
    fileId: null,
  });

  const refresh = useCallback(() => {
    getOverridesStatus().then(setStatus);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { status, refresh };
}

// ============================================
// Components
// ============================================

interface StatusBadgeProps {
  status: "active" | "inactive" | "disabled" | "warning";
  label: string;
}

function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${status}`}>
      {label}
    </span>
  );
}

interface StatusCardProps {
  title: string;
  children: React.ReactNode;
}

function StatusCard({ title, children }: StatusCardProps) {
  return (
    <div className="status-card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

// ============================================
// Main App
// ============================================

export function App() {
  const bridgeStatus = useBridgeStatus();
  const { status: overridesStatus, refresh: refreshOverrides } = useOverridesStatus();
  const publishInfo = usePublishInfo();
  
  // Permission checks - CRITICAL for Framer plugins
  const canSetCustomCode = useIsAllowedTo("setCustomCode");
  const canCreateCodeFile = useIsAllowedTo("createCodeFile");
  
  const [appName, setAppName] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState<string | null>(null);

  // Bridge Status Display
  const getBridgeStatusDisplay = () => {
    if (bridgeStatus.disabled) {
      return <StatusBadge status="disabled" label="Disabled by User" />;
    }
    if (bridgeStatus.installed) {
      return <StatusBadge status="active" label="Active" />;
    }
    return <StatusBadge status="inactive" label="Not Installed" />;
  };

  // Overrides Status Display
  const getOverridesStatusDisplay = () => {
    if (overridesStatus.installed) {
      return <StatusBadge status="active" label="Installed" />;
    }
    return <StatusBadge status="inactive" label="Not Installed" />;
  };

  // Publish Status Display
  const getPublishStatusDisplay = () => {
    if (publishInfo?.production?.url) {
      return <StatusBadge status="active" label="Published" />;
    }
    return <StatusBadge status="warning" label="Not Published" />;
  };

  // Handlers
  const handleInjectBridge = async () => {
    // Check permission before executing
    if (!framer.isAllowedTo("setCustomCode")) {
      framer.notify("Permission denied: Cannot modify custom code", { variant: "error" });
      return;
    }
    
    setIsLoading("bridge");
    try {
      await injectBridge();
      framer.notify("Bridge injected successfully!", { variant: "success" });
    } catch {
      framer.notify("Failed to inject bridge", { variant: "error" });
    } finally {
      setIsLoading(null);
    }
  };

  const handleGenerateOverrides = async () => {
    // Check permission before executing
    if (!framer.isAllowedTo("createCodeFile")) {
      framer.notify("Permission denied: Cannot create code files", { variant: "error" });
      return;
    }
    
    setIsLoading("overrides");
    try {
      await createOverridesFile();
      refreshOverrides();
      framer.notify("Overrides generated successfully!", { variant: "success" });
    } catch {
      framer.notify("Failed to generate overrides", { variant: "error" });
    } finally {
      setIsLoading(null);
    }
  };

  const handleConnectAccount = () => {
    // Mock login - in production, this would open OAuth flow
    setIsConnected(true);
    localStorage.setItem("framer-wrapper-connected", "true");
    framer.notify("Account connected!", { variant: "success" });
  };

  const handleBuildApp = async () => {
    if (!appName.trim()) {
      framer.notify("Please enter an app name", { variant: "error" });
      return;
    }

    if (!publishInfo?.production?.url) {
      framer.notify("Please publish your site first", { variant: "error" });
      return;
    }

    setIsLoading("build");
    
    // Mock build request - in production, this would call your backend
    const buildPayload = {
      appName: appName.trim(),
      siteUrl: publishInfo.production.url,
      userId: "mock-user-id",
      timestamp: Date.now(),
    };

    console.log("🚀 Build Request:", buildPayload);
    
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    framer.notify("Build request sent! Check console for details.", { variant: "success" });
    setIsLoading(null);
  };

  // Check for saved connection on mount
  useEffect(() => {
    const saved = localStorage.getItem("framer-wrapper-connected");
    if (saved === "true") {
      setIsConnected(true);
    }
  }, []);

  return (
    <main className="plugin-container">
      {/* Header */}
      <header className="plugin-header">
        <h1>📱 Framer Wrapper</h1>
        <p className="subtitle">Convert your site to a native app</p>
      </header>

      {/* Status Section */}
      <section className="status-section">
        <StatusCard title="System Status">
          <div className="status-row">
            <span className="status-label">Bridge:</span>
            {getBridgeStatusDisplay()}
          </div>
          <div className="status-row">
            <span className="status-label">Overrides:</span>
            {getOverridesStatusDisplay()}
          </div>
          <div className="status-row">
            <span className="status-label">Site:</span>
            {getPublishStatusDisplay()}
          </div>
        </StatusCard>
      </section>

      {/* Actions Section */}
      <section className="actions-section">
        <h2>Setup</h2>
        <div className="button-group">
          <button
            className="framer-button-primary"
            onClick={handleInjectBridge}
            disabled={isLoading === "bridge" || !canSetCustomCode}
            title={!canSetCustomCode ? "Permission denied" : undefined}
          >
            {isLoading === "bridge" ? "Injecting..." : bridgeStatus.installed ? "Update Bridge" : "Inject Bridge"}
          </button>
          <button
            className="framer-button-secondary"
            onClick={handleGenerateOverrides}
            disabled={isLoading === "overrides" || !canCreateCodeFile}
            title={!canCreateCodeFile ? "Permission denied" : undefined}
          >
            {isLoading === "overrides" ? "Generating..." : overridesStatus.installed ? "Update Overrides" : "Generate Overrides"}
          </button>
        </div>
      </section>

      {/* Build Section */}
      <section className="build-section">
        <h2>Build App</h2>
        
        <div className="input-group">
          <label htmlFor="appName">App Name</label>
          <input
            id="appName"
            type="text"
            placeholder="My Awesome App"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
          />
        </div>

        <div className="button-group">
          {!isConnected ? (
            <button
              className="framer-button-secondary"
              onClick={handleConnectAccount}
            >
              Connect Account
            </button>
          ) : (
            <button
              className="framer-button-primary"
              onClick={handleBuildApp}
              disabled={isLoading === "build" || !bridgeStatus.installed}
            >
              {isLoading === "build" ? "Building..." : "🚀 Build App"}
            </button>
          )}
        </div>

        {!bridgeStatus.installed && (
          <p className="helper-text warning">
            ⚠️ Inject the bridge first before building
          </p>
        )}
        
        {!publishInfo?.production?.url && bridgeStatus.installed && (
          <p className="helper-text warning">
            ⚠️ Publish your site to enable building
          </p>
        )}
      </section>

      {/* Footer */}
      <footer className="plugin-footer">
        <a href="https://github.com/your-repo/framer-wrapper" target="_blank" rel="noopener">
          Documentation
        </a>
      </footer>
    </main>
  );
}
