# API Reference

## Native Bridge API

The bridge enables communication between the Framer site (iframe) and native capabilities.

### Framer Side (Inside Iframe)

```javascript
// Available globally when bridge is injected
window.FramerNative.postMessage(action, payload);
```

#### Actions

| Action     | Payload                              | Description             |
| ---------- | ------------------------------------ | ----------------------- |
| `haptics`  | `"light"` \| `"medium"` \| `"heavy"` | Trigger haptic feedback |
| `share`    | `{ title, text, url }` or URL string | Open share sheet        |
| `scanner`  | `"open"`                             | Open camera             |
| `settings` | `"open"`                             | Open app settings       |
| `toast`    | `{ message, duration }`              | Show toast message      |
| `browser`  | URL string                           | Open in-app browser     |

#### Example Usage

```javascript
// Haptic feedback
window.FramerNative.postMessage("haptics", "medium");

// Share content
window.FramerNative.postMessage("share", {
  title: "Check this out!",
  text: "Amazing content",
  url: "https://example.com",
});

// Open camera
window.FramerNative.postMessage("scanner", "open");
```

### Native Side (Parent Window)

The native bridge listens for `FRAMER_NATIVE_CALL` messages:

```javascript
window.addEventListener("message", (event) => {
  if (event.data.type === "FRAMER_NATIVE_CALL") {
    const { action, payload } = event.data;
    // Handle action...
  }
});
```

#### Response Types

```javascript
// Sent back to iframe
{
  type: 'FRAMER_NATIVE_RESPONSE',
  action: 'scanner',
  result: { success: true, photo: 'file://...' }
}

// Camera result
{
  type: 'FRAMER_CAMERA_RESULT',
  photo: 'https://localhost/_capacitor_file_/...'
}
```

---

## Overrides API

### TapVibration

Adds haptic feedback on tap without blocking other interactions.

```typescript
export function TapVibration(): Override {
  return {
    onTapStart: () => {
      window.FramerNative?.postMessage("haptics", "medium");
    },
  };
}
```

**Props affected:** `onTapStart`

**Customization:** Edit `NativeActions.tsx` to change vibration style.

---

### ShareContent

Opens native share sheet with current page URL.

```typescript
export function ShareContent(): Override {
  return {
    onTap: () => {
      window.FramerNative?.postMessage("share", window.location.href);
    },
  };
}
```

**Props affected:** `onTap`

**Customization:** Pass custom title/text/url object.

---

### OpenScanner

Opens device camera.

```typescript
export function OpenScanner(): Override {
  return {
    onTap: () => {
      window.FramerNative?.postMessage("scanner", "open");
    },
  };
}
```

**Props affected:** `onTap`

**Future:** Will return photo data to Valtio store.

---

### OpenSettings

Opens app settings in device System Settings.

```typescript
export function OpenSettings(): Override {
  return {
    onTap: () => {
      window.FramerNative?.postMessage("settings", "open");
    },
  };
}
```

**Props affected:** `onTap`

---

### NoTapHighlight

Removes blue tap highlight on mobile.

```typescript
export function NoTapHighlight(): Override {
  return {
    style: {
      WebkitTapHighlightColor: "transparent",
    },
  };
}
```

**Props affected:** `style`

---

## Configuration API

### `WrapperConfig` Type

```typescript
interface WrapperConfig {
  app: AppConfig;
  source: SourceConfig;
  features: FeatureFlags;
  ios?: iOSConfig;
  android?: AndroidConfig;
}

interface AppConfig {
  name: string; // Display name
  bundleId: string; // com.company.app
  version: string; // 1.0.0
}

interface SourceConfig {
  url: string; // Framer site URL
  allowedDomains?: string[]; // Additional allowed origins
}

interface FeatureFlags {
  haptics: boolean;
  toast: boolean;
  browser: boolean;
  keepAwake: boolean;
  settings: boolean;
  share: boolean;
  camera: boolean;
  geolocation: boolean;
  biometrics: boolean;
  scanner: boolean;
  contacts: boolean;
  bluetooth: boolean;
  nfc: boolean;
  secureStorage: boolean;
  pushNotifications: boolean;
}
```

---

## Plugin Registry

Each feature maps to a Capacitor plugin:

```typescript
interface PluginDefinition {
  package: string; // npm package name
  pluginKey: string; // Capacitor.Plugins key
  methods: string[]; // Available methods
  androidPermissions: string[];
  iosUsageDescriptions: string[];
}
```

### Example Entry

```typescript
haptics: {
  package: '@capacitor/haptics',
  pluginKey: 'Haptics',
  methods: ['impact', 'notification', 'vibrate'],
  androidPermissions: ['android.permission.VIBRATE'],
  iosUsageDescriptions: [],
}
```

---

## Framer Plugin API Usage

### Inject Bridge

```typescript
import { framer } from "framer-plugin";

await framer.setCustomCode({
  html: BRIDGE_HTML,
  location: "headEnd",
});
```

### Generate Overrides

```typescript
const canCreate = await framer.isAllowedTo("createCodeFile");
if (canCreate) {
  await framer.createCodeFile("NativeActions.tsx", OVERRIDES_CONTENT);
}
```

### Check Override Status

```typescript
const files = await framer.getCodeFiles();
const hasOverrides = files.some((f) => f.name === "NativeActions.tsx");
```
