/**
 * Native Bridge for Capacitor
 * 
 * This script runs in the Capacitor parent window and receives
 * postMessage calls from the Framer iframe.
 */

// Capacitor plugins are available on window.Capacitor after sync
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🔌 Native Bridge: Initializing...');
  
  // Check if Capacitor is available
  const isNative = window.Capacitor && window.Capacitor.isNativePlatform();
  console.log('📱 Platform:', window.Capacitor?.getPlatform?.() || 'web');
  console.log('🌐 Is Native:', isNative);

  // Get plugin references (they're auto-registered by Capacitor)
  const Haptics = window.Capacitor?.Plugins?.Haptics;
  const Share = window.Capacitor?.Plugins?.Share;

  // Bridge implementation
  const bridge = {
    // Trigger haptic feedback
    triggerHaptic: async (style = 'medium') => {
      console.log('📳 triggerHaptic:', style);
      
      if (!isNative || !Haptics) {
        console.log('💡 Haptic simulated (web mode)');
        return { success: true, simulated: true };
      }

      try {
        const impactStyle = {
          light: 'LIGHT',
          medium: 'MEDIUM', 
          heavy: 'HEAVY'
        }[style] || 'MEDIUM';
        
        await Haptics.impact({ style: impactStyle });
        console.log('✅ Haptic triggered');
        return { success: true };
      } catch (error) {
        console.error('❌ Haptic error:', error);
        return { success: false, error: error.message };
      }
    },

    // Native share sheet
    share: async (data) => {
      console.log('📤 share:', data);
      
      if (!Share) {
        console.log('💡 Share simulated (web mode)');
        // Fallback to web share API
        if (navigator.share) {
          await navigator.share({
            title: data?.title || 'Shared from App',
            url: data?.url || window.location.href
          });
        }
        return { success: true, simulated: true };
      }

      try {
        await Share.share({
          title: data?.title || 'Shared from App',
          text: data?.text || '',
          url: data?.url || window.location.href,
          dialogTitle: 'Share'
        });
        console.log('✅ Share completed');
        return { success: true };
      } catch (error) {
        console.error('❌ Share error:', error);
        return { success: false, error: error.message };
      }
    },

    // Open camera/scanner
    openCamera: async () => {
      console.log('📷 openCamera');
      // TODO: Implement with @capacitor/camera
      alert('Camera feature coming soon!');
      return { success: false, message: 'Not implemented' };
    },

    // Open app settings
    openSettings: async () => {
      console.log('⚙️ openSettings');
      // TODO: Implement with @capacitor/app
      alert('Settings feature coming soon!');
      return { success: false, message: 'Not implemented' };
    }
  };

  // Expose bridge globally
  window.FramerWrapperBridge = bridge;

  // Listen for postMessage from Framer iframe
  window.addEventListener('message', async (event) => {
    const { type, action, payload } = event.data || {};
    
    // Handle FRAMER_NATIVE_CALL messages from iframe
    if (type === 'FRAMER_NATIVE_CALL') {
      console.log('📨 Received from iframe:', action, payload);
      
      let result = null;
      
      switch(action) {
        case 'haptics':
          result = await bridge.triggerHaptic(payload);
          break;
        case 'share':
          result = await bridge.share({ url: payload });
          break;
        case 'scanner':
          result = await bridge.openCamera();
          break;
        case 'settings':
          result = await bridge.openSettings();
          break;
        default:
          console.log('❓ Unknown action:', action);
          result = { success: false, error: 'Unknown action' };
      }
      
      // Send response back to iframe
      const iframe = document.getElementById('framer-content');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'FRAMER_NATIVE_RESPONSE',
          action: action,
          result: result
        }, '*');
      }
    }
  });

  console.log('✅ Native Bridge: Ready!');
  console.log('🔗 Methods:', Object.keys(bridge));
});
