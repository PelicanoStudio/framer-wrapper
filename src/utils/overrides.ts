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
// Apply these overrides to any element in Framer
// to trigger native functionality in the app.

declare global {
  interface Window {
    FramerNative?: {
      postMessage: (action: string, payload: string) => void;
    };
  }
}

/**
 * Haptic Feedback Override
 * Triggers a medium haptic vibration on tap.
 * 
 * Usage: Apply to any tappable element for tactile feedback.
 */
export function TapVibration(Component: ComponentType): ComponentType {
  return (props: any) => {
    return (
      <Component
        {...props}
        onTap={() => {
          if (window.FramerNative) {
            window.FramerNative.postMessage("haptics", "medium");
          }
        }}
      />
    );
  };
}

/**
 * Light Haptic Feedback Override
 * Triggers a light haptic vibration on tap.
 */
export function TapVibrationLight(Component: ComponentType): ComponentType {
  return (props: any) => {
    return (
      <Component
        {...props}
        onTap={() => {
          if (window.FramerNative) {
            window.FramerNative.postMessage("haptics", "light");
          }
        }}
      />
    );
  };
}

/**
 * Heavy Haptic Feedback Override
 * Triggers a heavy haptic vibration on tap.
 */
export function TapVibrationHeavy(Component: ComponentType): ComponentType {
  return (props: any) => {
    return (
      <Component
        {...props}
        onTap={() => {
          if (window.FramerNative) {
            window.FramerNative.postMessage("haptics", "heavy");
          }
        }}
      />
    );
  };
}

/**
 * Open Scanner Override
 * Opens the native camera scanner on tap.
 * 
 * Usage: Apply to a "Scan" button to open the native camera.
 */
export function OpenScanner(Component: ComponentType): ComponentType {
  return (props: any) => {
    return (
      <Component
        {...props}
        onTap={() => {
          if (window.FramerNative) {
            window.FramerNative.postMessage("scanner", "open");
          }
        }}
      />
    );
  };
}

/**
 * Share Content Override
 * Opens the native share sheet with the current page URL.
 */
export function ShareContent(Component: ComponentType): ComponentType {
  return (props: any) => {
    return (
      <Component
        {...props}
        onTap={() => {
          if (window.FramerNative) {
            window.FramerNative.postMessage("share", window.location.href);
          }
        }}
      />
    );
  };
}

/**
 * Open Settings Override
 * Opens the native app settings screen.
 */
export function OpenSettings(Component: ComponentType): ComponentType {
  return (props: any) => {
    return (
      <Component
        {...props}
        onTap={() => {
          if (window.FramerNative) {
            window.FramerNative.postMessage("settings", "open");
          }
        }}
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
 */
export async function createOverridesFile(): Promise<void> {
  const status = await getOverridesStatus();

  if (status.installed && status.fileId) {
    // Update existing file
    const file = await framer.getCodeFile(status.fileId);
    if (file) {
      await file.setFileContent(OVERRIDES_CONTENT);
    }
  } else {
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
