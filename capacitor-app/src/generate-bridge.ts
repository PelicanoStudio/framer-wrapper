/**
 * Bridge Generator
 * 
 * Generates the index.html with native bridge handlers
 * based on enabled features in wrapper.config.ts
 */

import { config } from '../wrapper.config';
import { PLUGIN_REGISTRY } from './plugin-registry';

// Handler templates for each feature
const HANDLERS: Record<string, string> = {
  haptics: `
    triggerHaptic: function(style) {
      style = style || 'medium';
      console.log('📳 triggerHaptic:', style);
      
      if (!Haptics) {
        console.log('💡 Haptic simulated');
        return Promise.resolve({ success: true, simulated: true });
      }

      var impactStyle = { light: 'LIGHT', medium: 'MEDIUM', heavy: 'HEAVY' }[style] || 'MEDIUM';
      return Haptics.impact({ style: impactStyle })
        .then(function() { return { success: true }; })
        .catch(function(e) { return { success: false, error: e.message }; });
    }`,

  toast: `
    showToast: function(message, duration) {
      console.log('🍞 showToast:', message);
      
      if (!Toast) {
        alert(message);
        return Promise.resolve({ success: true, simulated: true });
      }

      return Toast.show({ text: message, duration: duration || 'short' })
        .then(function() { return { success: true }; })
        .catch(function(e) { return { success: false, error: e.message }; });
    }`,

  browser: `
    openBrowser: function(url) {
      console.log('🌐 openBrowser:', url);
      
      if (!Browser) {
        window.open(url, '_blank');
        return Promise.resolve({ success: true, simulated: true });
      }

      return Browser.open({ url: url })
        .then(function() { return { success: true }; })
        .catch(function(e) { return { success: false, error: e.message }; });
    }`,

  share: `
    share: function(data) {
      console.log('📤 share:', data);
      
      if (!Share) {
        if (navigator.share) {
          return navigator.share({ title: data.title, url: data.url })
            .then(function() { return { success: true }; });
        }
        return Promise.resolve({ success: false, message: 'Share not available' });
      }

      return Share.share({
        title: data.title || 'Shared from App',
        text: data.text || '',
        url: data.url || window.location.href,
        dialogTitle: 'Share'
      })
      .then(function() { return { success: true }; })
      .catch(function(e) { return { success: false, error: e.message }; });
    }`,

  camera: `
    openCamera: function() {
      console.log('📷 openCamera');
      
      if (!Camera) {
        console.log('💡 Camera not available');
        return Promise.resolve({ success: false, message: 'Camera not available' });
      }

      return Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: 'uri',
        source: 'CAMERA'
      })
      .then(function(photo) {
        console.log('✅ Photo captured');
        sendToIframe('FRAMER_CAMERA_RESULT', { photo: photo.webPath });
        return { success: true, photo: photo.webPath };
      })
      .catch(function(e) { return { success: false, error: e.message }; });
    }`,

  geolocation: `
    getLocation: function() {
      console.log('📍 getLocation');
      
      if (!Geolocation) {
        return new Promise(function(resolve) {
          navigator.geolocation.getCurrentPosition(
            function(pos) { resolve({ success: true, lat: pos.coords.latitude, lng: pos.coords.longitude }); },
            function(err) { resolve({ success: false, error: err.message }); }
          );
        });
      }

      return Geolocation.getCurrentPosition()
        .then(function(pos) {
          var result = { success: true, lat: pos.coords.latitude, lng: pos.coords.longitude };
          sendToIframe('FRAMER_LOCATION_RESULT', result);
          return result;
        })
        .catch(function(e) { return { success: false, error: e.message }; });
    }`,

  scanner: `
    openScanner: function() {
      console.log('🔍 openScanner');
      
      if (!BarcodeScanner) {
        return Promise.resolve({ success: false, message: 'Scanner not available' });
      }

      return BarcodeScanner.checkPermission({ force: true })
        .then(function() { return BarcodeScanner.startScan(); })
        .then(function(result) {
          if (result.hasContent) {
            sendToIframe('FRAMER_SCAN_RESULT', { content: result.content });
            return { success: true, content: result.content };
          }
          return { success: false, message: 'No content' };
        })
        .catch(function(e) { return { success: false, error: e.message }; });
    }`,

  // Settings - opens app settings in device System Settings
  settings: `
    openSettings: function() {
      console.log('⚙️ openSettings');
      
      if (!NativeSettings) {
        console.log('💡 NativeSettings plugin not available');
        return Promise.resolve({ success: false, message: 'NativeSettings not available' });
      }

      return NativeSettings.open({ optionAndroid: 'application_details', optionIOS: 'app' })
        .then(function() {
          console.log('✅ Settings opened');
          return { success: true };
        })
        .catch(function(e) {
          console.error('❌ Settings error:', e);
          return { success: false, error: e.message };
        });
    }`,
};

// Action mappings (what the iframe sends -> which handler to call)
const ACTION_MAPPINGS: Record<string, { feature: string; handler: string }> = {
  haptics: { feature: 'haptics', handler: 'triggerHaptic' },
  toast: { feature: 'toast', handler: 'showToast' },
  browser: { feature: 'browser', handler: 'openBrowser' },
  share: { feature: 'share', handler: 'share' },
  scanner: { feature: 'camera', handler: 'openCamera' }, // Maps to camera for now
  camera: { feature: 'camera', handler: 'openCamera' },
  location: { feature: 'geolocation', handler: 'getLocation' },
  qr: { feature: 'scanner', handler: 'openScanner' },
  settings: { feature: 'settings', handler: 'openSettings' },
};

/**
 * Generate the complete index.html content
 */
export function generateIndexHtml(): string {
  const { app, source, features } = config;
  
  // Get plugin keys for enabled features
  const pluginVars = Object.entries(features)
    .filter(([, enabled]) => enabled)
    .map(([name]) => {
      const plugin = PLUGIN_REGISTRY[name];
      return plugin ? `var ${plugin.pluginKey} = Plugins.${plugin.pluginKey};` : '';
    })
    .filter(Boolean)
    .join('\n      ');

  // Get handlers for enabled features
  const handlers = Object.entries(features)
    .filter(([, enabled]) => enabled)
    .map(([name]) => HANDLERS[name])
    .filter(Boolean)
    .join(',\n');

  // Generate action switch cases
  const actionCases = Object.entries(ACTION_MAPPINGS)
    .filter(([, mapping]) => features[mapping.feature as keyof typeof features])
    .map(([action, mapping]) => `
            case '${action}':
              resultPromise = bridge.${mapping.handler}(payload);
              break;`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <title>${app.name}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 100%; height: 100%; overflow: hidden; background: #000; }
      iframe {
        width: 100%; height: 100%; border: none;
        padding-top: env(safe-area-inset-top);
        padding-bottom: env(safe-area-inset-bottom);
        padding-left: env(safe-area-inset-left);
        padding-right: env(safe-area-inset-right);
      }
    </style>
  </head>
  <body>
    <iframe
      id="framer-content"
      src="${source.url}"
      allow="camera; microphone; geolocation; accelerometer; gyroscope"
      allowfullscreen
    ></iframe>

    <script>
      (function() {
        console.log('🔌 Native Bridge: Initializing...');
        
        var Capacitor = window.Capacitor;
        var isNative = Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
        var Plugins = Capacitor && Capacitor.Plugins ? Capacitor.Plugins : {};
        
        console.log('📱 Platform:', Capacitor ? Capacitor.getPlatform() : 'web');
        console.log('🌐 Is Native:', isNative);

        // Plugin references
        ${pluginVars}

        // Helper: send message to iframe
        function sendToIframe(type, data) {
          var iframe = document.getElementById('framer-content');
          if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({ type: type, data: data }, '*');
          }
        }

        // Bridge handlers
        var bridge = {
          ${handlers}
        };

        window.FramerWrapperBridge = bridge;

        // Listen for messages from iframe
        window.addEventListener('message', function(event) {
          var data = event.data || {};
          if (data.type !== 'FRAMER_NATIVE_CALL') return;
          
          var action = data.action;
          var payload = data.payload;
          console.log('📨 Received:', action, payload);
          
          var resultPromise;
          switch(action) {
            ${actionCases}
            default:
              console.log('❓ Unknown action:', action);
              resultPromise = Promise.resolve({ success: false, error: 'Unknown action' });
          }
          
          if (resultPromise) {
            resultPromise.then(function(result) {
              sendToIframe('FRAMER_NATIVE_RESPONSE', { action: action, result: result });
            });
          }
        });

        console.log('✅ Native Bridge: Ready!');
        console.log('🔗 Methods:', Object.keys(bridge));
      })();
    </script>
  </body>
</html>`;
}

// If running directly, output the HTML
if (require.main === module) {
  console.log(generateIndexHtml());
}
