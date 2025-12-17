import { framer, CustomCode } from "framer-plugin";

/**
 * The HTML content to inject into the published site.
 * Includes viewport meta, native-app CSS, and the FramerNative bridge.
 */
const BRIDGE_HTML = `
<!-- Framer Wrapper: Native Bridge -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<style>
  /* Disable text selection for native app feel */
  body {
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
  }
  /* Re-enable selection for form inputs */
  input, textarea {
    -webkit-user-select: text;
    user-select: text;
  }
</style>
<script>
  window.FramerNative = {
    postMessage: function(action, payload) {
      if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.framerWrapper) {
        window.webkit.messageHandlers.framerWrapper.postMessage(JSON.stringify({ action: action, payload: payload }));
      } else if (window.AndroidBridge) {
        window.AndroidBridge.postMessage(JSON.stringify({ action: action, payload: payload }));
      } else {
        console.log("Wrapper Bridge not found (Web Mode):", action, payload);
      }
    }
  };
</script>
`;

export interface BridgeStatus {
  installed: boolean;
  disabled: boolean;
  html: string | null;
}

/**
 * Injects the native bridge code into the site's <head> section.
 * Uses framer.setCustomCode() with location "headEnd".
 */
export async function injectBridge(): Promise<void> {
  await framer.setCustomCode({
    html: BRIDGE_HTML,
    location: "headEnd",
  });
}

/**
 * Removes the native bridge code from the site.
 */
export async function removeBridge(): Promise<void> {
  await framer.setCustomCode({
    html: null,
    location: "headEnd",
  });
}

/**
 * Gets the current status of the bridge installation.
 * Returns whether it's installed, disabled by user, and the current HTML.
 */
export async function getBridgeStatus(): Promise<BridgeStatus> {
  const customCode: CustomCode = await framer.getCustomCode();
  const headEnd = customCode.headEnd;

  return {
    installed: headEnd.html !== null && headEnd.html.includes("FramerNative"),
    disabled: headEnd.disabled,
    html: headEnd.html,
  };
}
