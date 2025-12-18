/**
 * Wrapper Configuration Types
 * 
 * Defines the schema for wrapper.config.ts
 */

export interface AppConfig {
  name: string;
  bundleId: string;
  version: string;
}

export interface SourceConfig {
  url: string;
  allowedDomains?: string[];
}

export interface FeatureFlags {
  // Level 1: Simple (fire & forget)
  haptics: boolean;
  toast: boolean;
  browser: boolean;
  keepAwake: boolean;
  settings: boolean;
  
  // Level 2: Returns data
  share: boolean;
  camera: boolean;
  geolocation: boolean;
  biometrics: boolean;
  
  // Level 3: Complex (needs Valtio)
  scanner: boolean;
  contacts: boolean;
  
  // Level 4: Stateful
  bluetooth: boolean;
  nfc: boolean;
  secureStorage: boolean;
  pushNotifications: boolean;
}

export interface iOSConfig {
  statusBarStyle?: 'default' | 'dark' | 'light';
  backgroundColor?: string;
}

export interface AndroidConfig {
  statusBarColor?: string;
  navigationBarColor?: string;
}

export interface WrapperConfig {
  app: AppConfig;
  source: SourceConfig;
  features: FeatureFlags;
  ios?: iOSConfig;
  android?: AndroidConfig;
}

/**
 * Default feature configuration (all disabled)
 */
export const DEFAULT_FEATURES: FeatureFlags = {
  haptics: false,
  toast: false,
  browser: false,
  keepAwake: false,
  settings: false,
  share: false,
  camera: false,
  geolocation: false,
  biometrics: false,
  scanner: false,
  contacts: false,
  bluetooth: false,
  nfc: false,
  secureStorage: false,
  pushNotifications: false,
};
