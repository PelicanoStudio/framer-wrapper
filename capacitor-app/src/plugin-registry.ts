/**
 * Plugin Registry
 * 
 * Maps feature names to their Capacitor plugin packages and methods.
 * Used for generating the native bridge with only enabled features.
 */

export interface PluginDefinition {
  /** npm package name */
  package: string;
  /** Methods exposed by this plugin */
  methods: string[];
  /** Android permissions required */
  androidPermissions: string[];
  /** iOS usage descriptions needed in Info.plist */
  iosUsageDescriptions: string[];
  /** Capacitor.Plugins key */
  pluginKey: string;
}

export const PLUGIN_REGISTRY: Record<string, PluginDefinition> = {
  haptics: {
    package: '@capacitor/haptics',
    pluginKey: 'Haptics',
    methods: ['impact', 'notification', 'vibrate'],
    androidPermissions: ['android.permission.VIBRATE'],
    iosUsageDescriptions: [],
  },

  toast: {
    package: '@capacitor/toast',
    pluginKey: 'Toast',
    methods: ['show'],
    androidPermissions: [],
    iosUsageDescriptions: [],
  },

  browser: {
    package: '@capacitor/browser',
    pluginKey: 'Browser',
    methods: ['open', 'close'],
    androidPermissions: [],
    iosUsageDescriptions: [],
  },

  keepAwake: {
    package: '@capacitor-community/keep-awake',
    pluginKey: 'KeepAwake',
    methods: ['keepAwake', 'allowSleep', 'isKeptAwake'],
    androidPermissions: ['android.permission.WAKE_LOCK'],
    iosUsageDescriptions: [],
  },

  share: {
    package: '@capacitor/share',
    pluginKey: 'Share',
    methods: ['share', 'canShare'],
    androidPermissions: [],
    iosUsageDescriptions: [],
  },

  camera: {
    package: '@capacitor/camera',
    pluginKey: 'Camera',
    methods: ['getPhoto', 'pickImages', 'pickLimitedLibraryPhotos'],
    androidPermissions: [
      'android.permission.CAMERA',
      'android.permission.READ_EXTERNAL_STORAGE',
    ],
    iosUsageDescriptions: [
      'NSCameraUsageDescription',
      'NSPhotoLibraryUsageDescription',
    ],
  },

  geolocation: {
    package: '@capacitor/geolocation',
    pluginKey: 'Geolocation',
    methods: ['getCurrentPosition', 'watchPosition', 'clearWatch'],
    androidPermissions: [
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
    ],
    iosUsageDescriptions: [
      'NSLocationWhenInUseUsageDescription',
      'NSLocationAlwaysUsageDescription',
    ],
  },

  biometrics: {
    package: '@capacitor-community/biometric-auth',
    pluginKey: 'BiometricAuth',
    methods: ['authenticate', 'isAvailable'],
    androidPermissions: ['android.permission.USE_BIOMETRIC'],
    iosUsageDescriptions: ['NSFaceIDUsageDescription'],
  },

  scanner: {
    package: '@capacitor-community/barcode-scanner',
    pluginKey: 'BarcodeScanner',
    methods: ['startScan', 'stopScan', 'checkPermission', 'prepare'],
    androidPermissions: ['android.permission.CAMERA'],
    iosUsageDescriptions: ['NSCameraUsageDescription'],
  },

  contacts: {
    package: '@capacitor-community/contacts',
    pluginKey: 'Contacts',
    methods: ['getContacts', 'getContact', 'pickContact'],
    androidPermissions: ['android.permission.READ_CONTACTS'],
    iosUsageDescriptions: ['NSContactsUsageDescription'],
  },

  bluetooth: {
    package: '@capacitor-community/bluetooth-le',
    pluginKey: 'BluetoothLe',
    methods: ['initialize', 'scan', 'connect', 'read', 'write', 'disconnect'],
    androidPermissions: [
      'android.permission.BLUETOOTH',
      'android.permission.BLUETOOTH_ADMIN',
      'android.permission.BLUETOOTH_CONNECT',
      'android.permission.BLUETOOTH_SCAN',
      'android.permission.ACCESS_FINE_LOCATION',
    ],
    iosUsageDescriptions: ['NSBluetoothAlwaysUsageDescription'],
  },

  nfc: {
    package: '@capacitor-community/nfc',
    pluginKey: 'Nfc',
    methods: ['read', 'write', 'erase'],
    androidPermissions: ['android.permission.NFC'],
    iosUsageDescriptions: ['NFCReaderUsageDescription'],
  },

  secureStorage: {
    package: '@capacitor-community/secure-storage-plugin',
    pluginKey: 'SecureStoragePlugin',
    methods: ['get', 'set', 'remove', 'clear', 'keys'],
    androidPermissions: [],
    iosUsageDescriptions: [],
  },

  pushNotifications: {
    package: '@capacitor/push-notifications',
    pluginKey: 'PushNotifications',
    methods: ['register', 'getDeliveredNotifications', 'removeAllDeliveredNotifications'],
    androidPermissions: ['android.permission.POST_NOTIFICATIONS'],
    iosUsageDescriptions: [],
  },

  settings: {
    package: 'capacitor-native-settings',
    pluginKey: 'NativeSettings',
    methods: ['open', 'openIOS', 'openAndroid'],
    androidPermissions: [],
    iosUsageDescriptions: [],
  },
};

/**
 * Get enabled plugins based on feature flags
 */
export function getEnabledPlugins(features: Record<string, boolean>): PluginDefinition[] {
  return Object.entries(features)
    .filter(([, enabled]) => enabled)
    .map(([name]) => PLUGIN_REGISTRY[name])
    .filter(Boolean);
}

/**
 * Get all required Android permissions for enabled features
 */
export function getAndroidPermissions(features: Record<string, boolean>): string[] {
  const plugins = getEnabledPlugins(features);
  const permissions = new Set<string>();
  plugins.forEach(p => p.androidPermissions.forEach(perm => permissions.add(perm)));
  return Array.from(permissions);
}

/**
 * Get all required iOS usage descriptions for enabled features
 */
export function getIOSUsageDescriptions(features: Record<string, boolean>): string[] {
  const plugins = getEnabledPlugins(features);
  const descriptions = new Set<string>();
  plugins.forEach(p => p.iosUsageDescriptions.forEach(desc => descriptions.add(desc)));
  return Array.from(descriptions);
}
