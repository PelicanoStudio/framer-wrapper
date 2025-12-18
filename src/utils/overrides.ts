import { framer } from "framer-plugin";

/**
 * The name of the overrides file to create in the project.
 */
const OVERRIDES_FILE_NAME = "NativeActions.tsx";

/**
 * The content of the NativeActions.tsx overrides file.
 * Includes ready-to-use overrides for native functionality.
 */
const OVERRIDES_CONTENT = `import type { ComponentType } from "react"

// ============================================
// Framer Wrapper - Native Action Overrides
// ============================================
// These overrides ADD native functionality without
// blocking Framer's built-in interactions.

declare global {
  interface Window {
    FramerNative?: {
      postMessage: (action: string, payload: string) => void;
    };
  }
}

// Style to remove the blue tap highlight
const noTapHighlight = {
  WebkitTapHighlightColor: "transparent",
  WebkitTouchCallout: "none",
  WebkitUserSelect: "none",
  userSelect: "none",
} as const;

/**
 * Haptic Feedback Override (Medium)
 * Triggers haptic on tap START, allowing original interactions to continue.
 */
export function TapVibration(Component: ComponentType): ComponentType {
  return (props: any) => {
    const handleTapStart = () => {
      if (window.FramerNative) {
        window.FramerNative.postMessage("haptics", "medium");
      }
      // Original onTapStart still fires via props spread
    };
    
    return (
      <Component
        {...props}
        style={{ ...props.style, ...noTapHighlight }}
        onTapStart={(e: any) => {
          handleTapStart();
          props.onTapStart?.(e); // Call original if exists
        }}
      />
    );
  };
}

/**
 * Light Haptic Feedback Override
 */
export function TapVibrationLight(Component: ComponentType): ComponentType {
  return (props: any) => {
    const handleTapStart = () => {
      if (window.FramerNative) {
        window.FramerNative.postMessage("haptics", "light");
      }
    };
    
    return (
      <Component
        {...props}
        style={{ ...props.style, ...noTapHighlight }}
        onTapStart={(e: any) => {
          handleTapStart();
          props.onTapStart?.(e);
        }}
      />
    );
  };
}

/**
 * Heavy Haptic Feedback Override
 */
export function TapVibrationHeavy(Component: ComponentType): ComponentType {
  return (props: any) => {
    const handleTapStart = () => {
      if (window.FramerNative) {
        window.FramerNative.postMessage("haptics", "heavy");
      }
    };
    
    return (
      <Component
        {...props}
        style={{ ...props.style, ...noTapHighlight }}
        onTapStart={(e: any) => {
          handleTapStart();
          props.onTapStart?.(e);
        }}
      />
    );
  };
}

/**
 * Open Scanner Override
 * Opens native camera scanner, original interactions preserved.
 */
export function OpenScanner(Component: ComponentType): ComponentType {
  return (props: any) => {
    const handleTap = () => {
      if (window.FramerNative) {
        window.FramerNative.postMessage("scanner", "open");
      }
    };
    
    return (
      <Component
        {...props}
        style={{ ...props.style, ...noTapHighlight }}
        onTap={(e: any) => {
          handleTap();
          props.onTap?.(e); // Call original onTap if exists
        }}
      />
    );
  };
}

/**
 * Share Content Override
 * Opens native share sheet, original interactions preserved.
 */
export function ShareContent(Component: ComponentType): ComponentType {
  return (props: any) => {
    const handleTap = () => {
      if (window.FramerNative) {
        window.FramerNative.postMessage("share", window.location.href);
      }
    };
    
    return (
      <Component
        {...props}
        style={{ ...props.style, ...noTapHighlight }}
        onTap={(e: any) => {
          handleTap();
          props.onTap?.(e);
        }}
      />
    );
  };
}

/**
 * Open Settings Override
 * Opens native app settings, original interactions preserved.
 */
export function OpenSettings(Component: ComponentType): ComponentType {
  return (props: any) => {
    const handleTap = () => {
      if (window.FramerNative) {
        window.FramerNative.postMessage("settings", "open");
      }
    };
    
    return (
      <Component
        {...props}
        style={{ ...props.style, ...noTapHighlight }}
        onTap={(e: any) => {
          handleTap();
          props.onTap?.(e);
        }}
      />
    );
  };
}

/**
 * No Tap Highlight Override (Standalone)
 * Just removes the blue tap highlight without adding any native action.
 */
export function NoTapHighlight(Component: ComponentType): ComponentType {
  return (props: any) => {
    return (
      <Component
        {...props}
        style={{ ...props.style, ...noTapHighlight }}
      />
    );
  };
}
`;

export interface OverridesStatus {
  installed: boolean;
  fileId: string | null;
}

/**
 * Checks if the NativeActions.tsx file already exists in the project.
 */
export async function getOverridesStatus(): Promise<OverridesStatus> {
  const codeFiles = await framer.getCodeFiles();
  
  for (const file of codeFiles) {
    // Check if the file name matches
    if (file.name === OVERRIDES_FILE_NAME) {
      return {
        installed: true,
        fileId: file.id,
      };
    }
  }

  return {
    installed: false,
    fileId: null,
  };
}

/**
 * Creates the NativeActions.tsx overrides file in the project.
 * If the file already exists, it will update its content.
 * Checks permissions before modifying files.
 */
export async function createOverridesFile(): Promise<void> {
  const status = await getOverridesStatus();

  if (status.installed && status.fileId) {
    // Check permission before updating
    const canSetContent = await framer.isAllowedTo("CodeFile.setFileContent");
    if (!canSetContent) {
      throw new Error("Permission denied: Cannot update code file content");
    }
    
    // Update existing file
    const file = await framer.getCodeFile(status.fileId);
    if (file) {
      await file.setFileContent(OVERRIDES_CONTENT);
    }
  } else {
    // Check permission before creating
    const canCreate = await framer.isAllowedTo("createCodeFile");
    if (!canCreate) {
      throw new Error("Permission denied: Cannot create code files");
    }
    
    // Create new file with name and content
    await framer.createCodeFile(OVERRIDES_FILE_NAME, OVERRIDES_CONTENT);
  }
}

/**
 * Removes the NativeActions.tsx file from the project.
 */
export async function removeOverridesFile(): Promise<void> {
  const status = await getOverridesStatus();

  if (status.installed && status.fileId) {
    const file = await framer.getCodeFile(status.fileId);
    if (file) {
      await file.remove();
    }
  }
}

// ============================================
// Available Overrides Configuration
// ============================================

/**
 * List of available overrides that can be applied to layers.
 * These match the exports in NativeActions.tsx.
 */
export const AVAILABLE_OVERRIDES = [
  { name: "TapVibration", label: "Haptic Feedback (Medium)", icon: "📳" },
  { name: "TapVibrationLight", label: "Haptic Feedback (Light)", icon: "📳" },
  { name: "TapVibrationHeavy", label: "Haptic Feedback (Heavy)", icon: "📳" },
  { name: "OpenScanner", label: "Open QR Scanner", icon: "📷" },
  { name: "ShareContent", label: "Share Native Sheet", icon: "📤" },
  { name: "OpenSettings", label: "Open App Settings", icon: "⚙️" },
  { name: "NoTapHighlight", label: "Remove Tap Highlight", icon: "🚫" },
] as const;

export type OverrideName = (typeof AVAILABLE_OVERRIDES)[number]["name"];
