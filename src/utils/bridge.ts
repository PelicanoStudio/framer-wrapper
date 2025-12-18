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
    /* Remove tap highlight globally */
    -webkit-tap-highlight-color: transparent;
  }
  /* Re-enable selection for form inputs */
  input, textarea {
    -webkit-user-select: text;
    user-select: text;
  }
</style>
<script>
  (function() {
    // Native bridge for communication with Capacitor parent window
    window.FramerNative = {
      postMessage: function(action, payload) {
        // Method 1: If we're in an iframe, use postMessage to parent
        if (window.parent !== window) {
          window.parent.postMessage({
            type: 'FRAMER_NATIVE_CALL',
            action: action,
            payload: payload
          }, '*');
          console.log('📱 [FramerNative] Sent to parent:', action, payload);
          return;
        }
        
        // Method 2: Direct Capacitor bridge (if not in iframe)
        if (window.FramerWrapperBridge) {
          var bridge = window.FramerWrapperBridge;
          switch(action) {
            case 'haptics':
              bridge.triggerHaptic && bridge.triggerHaptic(payload);
              break;
            case 'share':
              bridge.share && bridge.share({ url: payload });
              break;
            case 'scanner':
              bridge.openCamera && bridge.openCamera();
              break;
            case 'settings':
              bridge.openSettings && bridge.openSettings();
              break;
            default:
              console.log('📱 [FramerNative] Unknown action:', action);
          }
          return;
        }
        
        // Method 3: iOS WKWebView
        if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.framerWrapper) {
          window.webkit.messageHandlers.framerWrapper.postMessage(JSON.stringify({ action: action, payload: payload }));
          return;
        }
        
        // Method 4: Android WebView
        if (window.AndroidBridge) {
          window.AndroidBridge.postMessage(JSON.stringify({ action: action, payload: payload }));
          return;
        }
        
        // Fallback: Just log
        console.log('📱 [FramerNative] Web Mode (no bridge):', action, payload);
      }
    };
    
    // Listen for responses from parent (if in iframe)
    window.addEventListener('message', function(event) {
      if (event.data && event.data.type === 'FRAMER_NATIVE_RESPONSE') {
        console.log('📱 [FramerNative] Response from parent:', event.data);
      }
    });
    
    console.log('📱 [FramerNative] Bridge initialized, iframe:', window.parent !== window);
  })();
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
