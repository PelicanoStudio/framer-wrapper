/**
 * Wrapper Configuration
 * 
 * This file defines all settings for wrapping a Framer site as a native app.
 * Edit this file to configure your app.
 */

import type { WrapperConfig } from './src/types';

export const config: WrapperConfig = {
  // =========================================
  // App Identity
  // =========================================
  app: {
    name: "Framer Wrapper",
    bundleId: "com.pelicano.framerwrapper",
    version: "1.0.0",
  },

  // =========================================
  // Source Website
  // =========================================
  source: {
    url: "https://joyful-feedback-591189.framer.app/",
    allowedDomains: ["*.framer.app", "*.framer.website"],
  },

  // =========================================
  // Enabled Features
  // Only enabled features are compiled into the app
  // =========================================
  features: {
    // Level 1: Simple (fire & forget)
    haptics: true,
    toast: true,
    browser: true,
    keepAwake: false,
    settings: true,

    // Level 2: Returns data
    share: true,
    camera: true,
    geolocation: false,
    biometrics: false,

    // Level 3: Complex (needs Valtio state)
    scanner: true,
    contacts: false,

    // Level 4: Stateful connections
    bluetooth: false,
    nfc: false,
    secureStorage: false,
    pushNotifications: false,
  },

  // =========================================
  // Platform-Specific Settings
  // =========================================
  ios: {
    statusBarStyle: "dark",
  },

  android: {
    statusBarColor: "#000000",
    navigationBarColor: "#000000",
  },
};
