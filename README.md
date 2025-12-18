# Framer Wrapper

Convert any Framer website into a native mobile app with access to device features like haptics, camera, share, and more.

## Overview

Framer Wrapper is a two-part system:

1. **Framer Plugin** - Injects a native bridge into your Framer site and generates override components
2. **Capacitor App** - A native shell that wraps your Framer site and exposes device APIs

## Features (MVP)

| Feature      | Override       | Description                                      |
| ------------ | -------------- | ------------------------------------------------ |
| **Haptics**  | `TapVibration` | Vibration feedback on tap (light, medium, heavy) |
| **Share**    | `ShareContent` | Native share sheet with title, text, URL         |
| **Camera**   | `OpenScanner`  | Open device camera and capture photo             |
| **Settings** | `OpenSettings` | Open app settings in device System Settings      |
| **Toast**    | -              | Native toast notifications                       |
| **Browser**  | -              | In-app browser for external URLs                 |

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    Native App (Capacitor)                 │
│  ┌────────────────────────────────────────────────────┐  │
│  │                  Native Bridge                      │  │
│  │   - Listens for postMessage from iframe            │  │
│  │   - Calls Capacitor plugins (Haptics, Camera...)   │  │
│  │   - Sends results back to iframe                   │  │
│  └────────────────────────────────────────────────────┘  │
│                           ↕                               │
│  ┌────────────────────────────────────────────────────┐  │
│  │               Iframe (Framer Site)                  │  │
│  │   - Injected bridge code                           │  │
│  │   - Overrides call window.FramerNative.postMessage │  │
│  │   - Receives responses from parent                 │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

## Project Structure

```
framer-wrapper/
├── src/                          # Framer Plugin source
│   ├── App.tsx                   # Plugin UI
│   └── utils/
│       ├── bridge.ts             # Bridge injection code
│       └── overrides.ts          # Override templates
│
├── capacitor-app/                # Native app source
│   ├── wrapper.config.ts         # ⭐ App configuration
│   ├── src/
│   │   ├── types.ts              # TypeScript types
│   │   ├── plugin-registry.ts    # Plugin definitions
│   │   └── generate-bridge.ts    # HTML generator
│   ├── www/
│   │   └── index.html            # Generated (don't edit)
│   └── android/                  # Android project
│
└── dist/                         # Built plugin
```

## Quick Start

### Prerequisites

- Node.js 18+
- Android Studio (for Android builds)
- Xcode (for iOS builds, macOS only)

### 1. Setup Framer Plugin

```bash
# Clone and install
git clone https://github.com/PelicanoStudio/framer-wrapper.git
cd framer-wrapper
npm install

# Start development server
npm run dev
```

### 2. In Framer

1. Open your Framer project
2. Go to **Plugins** → **Development** → **localhost:5173**
3. Click **Inject Bridge** to add the native communication bridge
4. Click **Generate Overrides** to create `NativeActions.tsx`
5. Apply overrides to your components (e.g., `TapVibration` on a button)
6. **Publish** your Framer site

### 3. Configure Capacitor App

Edit `capacitor-app/wrapper.config.ts`:

```typescript
export const config: WrapperConfig = {
  app: {
    name: "My App",
    bundleId: "com.mycompany.myapp",
    version: "1.0.0",
  },
  source: {
    url: "https://your-site.framer.app/", // Your published Framer URL
  },
  features: {
    haptics: true,
    share: true,
    camera: false, // Only enable what you need
    // ...
  },
};
```

### 4. Build Native App

```bash
cd capacitor-app

# Install dependencies
npm install

# Generate index.html from config
npm run build

# Sync with Android
npx cap sync android

# Open in Android Studio
npx cap open android
```

In Android Studio:

1. **Sync Project with Gradle Files**
2. **Build** → **Rebuild Project**
3. **Run** on emulator or device

## Configuration Reference

### `wrapper.config.ts`

| Property       | Type    | Description                             |
| -------------- | ------- | --------------------------------------- |
| `app.name`     | string  | App name displayed on device            |
| `app.bundleId` | string  | Unique app identifier (com.company.app) |
| `app.version`  | string  | Version string (1.0.0)                  |
| `source.url`   | string  | Published Framer site URL               |
| `features.*`   | boolean | Enable/disable native features          |

### Available Features

| Feature       | Description           | Plugin Used                          |
| ------------- | --------------------- | ------------------------------------ |
| `haptics`     | Vibration feedback    | @capacitor/haptics                   |
| `toast`       | Native toast messages | @capacitor/toast                     |
| `browser`     | In-app browser        | @capacitor/browser                   |
| `share`       | Share sheet           | @capacitor/share                     |
| `camera`      | Photo capture         | @capacitor/camera                    |
| `settings`    | Open app settings     | capacitor-native-settings            |
| `geolocation` | GPS location          | @capacitor/geolocation               |
| `scanner`     | QR/Barcode scanner    | @capacitor-community/barcode-scanner |

## Overrides Reference

### TapVibration

Adds haptic feedback to any tappable component.

```tsx
// In Framer, apply to a button
import { TapVibration } from "./NativeActions";

// Usage: Element → Code Overrides → TapVibration
```

### ShareContent

Opens native share sheet.

```tsx
// Shares the current page URL
import { ShareContent } from "./NativeActions";
```

### OpenScanner

Opens camera for photo capture.

```tsx
import { OpenScanner } from "./NativeActions";
```

### OpenSettings

Opens app settings in device System Settings.

```tsx
import { OpenSettings } from "./NativeActions";
```

## Troubleshooting

### "TypeError: Failed to resolve module specifier"

The native bridge must be inline in index.html, not a separate ES module. Run `npm run build` in capacitor-app.

### Haptics not working in emulator

Haptic feedback requires a physical device. The emulator cannot vibrate.

### "Invoking protected message type without checking permissions"

The plugin now checks permissions before modifying code files. Ensure you have edit access in Framer.

### After copying files, app doesn't update

In Android Studio: **Sync Project with Gradle Files** then **Build → Rebuild Project**

## Development

### Plugin Development

```bash
npm run dev      # Start dev server
npm run build    # Build plugin
```

### Capacitor App Development

```bash
cd capacitor-app
npm run build    # Generate index.html
npm run sync     # Sync with Android
npm run dev      # Build + Sync together
```

## Roadmap

- [ ] Valtio state management for reactive data
- [ ] Geolocation with live updates
- [ ] Biometric authentication
- [ ] QR/Barcode scanner with results
- [ ] Bluetooth Low Energy
- [ ] Push Notifications
- [ ] Cloud build service

## License

MIT

## Author

Pelicano Studio
