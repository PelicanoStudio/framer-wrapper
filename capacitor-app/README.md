# Capacitor App - Native Shell

This is the native app shell that wraps a Framer website and exposes device capabilities.

## How It Works

1. **Configuration**: Edit `wrapper.config.ts` with your app settings and URL
2. **Generation**: `npm run build` generates `www/index.html` with only enabled features
3. **Sync**: `npx cap sync android` copies web assets to Android project
4. **Build**: Android Studio compiles the APK

## Commands

```bash
npm install       # Install dependencies
npm run build     # Generate www/index.html
npm run sync      # Sync with Android
npm run dev       # Build + Sync combined
npm run open      # Open Android Studio
```

## Configuration

### `wrapper.config.ts`

```typescript
export const config: WrapperConfig = {
  // App identity
  app: {
    name: "My App",
    bundleId: "com.company.myapp",
    version: "1.0.0",
  },

  // Source website
  source: {
    url: "https://your-site.framer.app/",
  },

  // Feature flags
  features: {
    haptics: true, // Vibration feedback
    toast: true, // Native notifications
    browser: true, // In-app browser
    share: true, // Share sheet
    camera: true, // Photo capture
    settings: true, // App settings
    // Future features:
    geolocation: false,
    biometrics: false,
    scanner: false,
    // ...
  },
};
```

### How Features Work

Only features set to `true` are compiled into the final app:

```
features.haptics = true   → Haptics plugin included
features.camera = false   → Camera code stripped from build
```

This keeps the app lightweight and reduces APK size.

## Adding New Features

### 1. Add to Type Definitions

Edit `src/types.ts`:

```typescript
export interface FeatureFlags {
  // ...existing
  myFeature: boolean;
}
```

### 2. Add to Plugin Registry

Edit `src/plugin-registry.ts`:

```typescript
myFeature: {
  package: '@capacitor/my-feature',
  pluginKey: 'MyFeature',
  methods: ['doSomething'],
  androidPermissions: [],
  iosUsageDescriptions: [],
},
```

### 3. Add Handler Template

Edit `src/generate-bridge.ts`:

```typescript
const HANDLERS = {
  // ...existing
  myFeature: `
    doSomething: function() {
      console.log('📱 doSomething');
      return MyFeature.doSomething()
        .then(function() { return { success: true }; })
        .catch(function(e) { return { success: false, error: e.message }; });
    }`,
};
```

### 4. Add Action Mapping

```typescript
const ACTION_MAPPINGS = {
  // ...existing
  myAction: { feature: "myFeature", handler: "doSomething" },
};
```

### 5. Install Plugin

```bash
npm install @capacitor/my-feature
npm run build
npx cap sync android
```

## Project Structure

```
capacitor-app/
├── wrapper.config.ts     # ⭐ Main configuration
├── capacitor.config.ts   # Capacitor settings
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
│
├── src/
│   ├── types.ts          # TypeScript types
│   ├── plugin-registry.ts # Plugin definitions
│   └── generate-bridge.ts # HTML generator
│
├── www/
│   └── index.html        # Generated (don't edit directly)
│
└── android/              # Android project (managed by Capacitor)
    ├── app/
    │   └── src/main/
    └── build.gradle
```

## Troubleshooting

### Build fails after adding plugin

```bash
npx cap sync android
```

Then in Android Studio: **Sync Project with Gradle Files**

### Changes not appearing

1. Run `npm run build` to regenerate index.html
2. Run `npx cap sync android`
3. In Android Studio: **Build → Rebuild Project**

### Plugin compatibility errors

Some plugins may not support Capacitor 8 yet. Check npm page for version compatibility.

## Dependencies

| Package                   | Version | Purpose          |
| ------------------------- | ------- | ---------------- |
| @capacitor/core           | 8.x     | Core runtime     |
| @capacitor/android        | 8.x     | Android platform |
| @capacitor/haptics        | 8.x     | Vibration        |
| @capacitor/share          | 8.x     | Share sheet      |
| @capacitor/camera         | 8.x     | Photo capture    |
| @capacitor/toast          | 8.x     | Notifications    |
| @capacitor/browser        | 8.x     | In-app browser   |
| @capacitor/geolocation    | 8.x     | GPS location     |
| capacitor-native-settings | 7.x     | App settings     |
