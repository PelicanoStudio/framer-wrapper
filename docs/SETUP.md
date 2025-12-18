# Setup Guide

Complete step-by-step guide to set up Framer Wrapper from scratch.

## Prerequisites

### Required Software

| Software       | Version | Download                                                      |
| -------------- | ------- | ------------------------------------------------------------- |
| Node.js        | 18+     | [nodejs.org](https://nodejs.org)                              |
| Android Studio | Latest  | [developer.android.com](https://developer.android.com/studio) |
| Git            | Latest  | [git-scm.com](https://git-scm.com)                            |

### Android Studio Setup

After installing Android Studio:

1. Open **SDK Manager** (Tools → SDK Manager)
2. Install:

   - Android SDK Platform 34
   - Android SDK Build-Tools
   - Android Emulator
   - Android SDK Platform-Tools

3. Create a virtual device (Tools → Device Manager → Create Device)
   - Recommended: Pixel 6, API 34

---

## Step 1: Clone the Project

```bash
git clone https://github.com/PelicanoStudio/framer-wrapper.git
cd framer-wrapper/framer-wrapper
npm install
```

---

## Step 2: Start Plugin Development Server

```bash
npm run dev
```

Keep this terminal running. The plugin will be available at `http://localhost:5173`.

---

## Step 3: Configure Your Framer Site

### In Framer Editor:

1. Open your project
2. Go to **Plugins** → **Development** → Enter `http://localhost:5173`
3. The Framer Wrapper plugin should appear

### Using the Plugin:

1. **Dashboard Tab**

   - View current status
   - See which features are available

2. **Inject Bridge** Button

   - Click to inject the native communication bridge
   - This adds code to your site's `<head>`
   - Status should change to "Bridge Injected ✓"

3. **Generate Overrides** Button

   - Creates `NativeActions.tsx` in your Code panel
   - Contains ready-to-use override functions

4. **Apply Overrides to Components**

   - Select a component (e.g., a button)
   - In the right panel, find "Code Overrides"
   - Select `NativeActions.tsx` → `TapVibration`

5. **Publish Your Site**
   - Click "Publish" in Framer
   - Copy the published URL (e.g., `https://your-site.framer.app/`)

---

## Step 4: Configure Capacitor App

Navigate to the capacitor-app folder:

```bash
cd capacitor-app
```

Edit `wrapper.config.ts`:

```typescript
export const config: WrapperConfig = {
  app: {
    name: "Your App Name",
    bundleId: "com.yourcompany.yourapp",
    version: "1.0.0",
  },
  source: {
    url: "https://your-site.framer.app/", // Your published URL
  },
  features: {
    haptics: true,
    share: true,
    camera: true,
    settings: true,
    toast: true,
    browser: true,
    // Disable unused features:
    geolocation: false,
    biometrics: false,
    scanner: false,
    contacts: false,
    bluetooth: false,
    nfc: false,
    secureStorage: false,
    pushNotifications: false,
  },
};
```

---

## Step 5: Build the Native App

### Install Dependencies

```bash
npm install
```

### Generate Bridge HTML

```bash
npm run build
```

This reads `wrapper.config.ts` and generates `www/index.html` with only enabled features.

### Sync with Android

```bash
npx cap sync android
```

This copies web assets to the Android project.

### Open in Android Studio

```bash
npx cap open android
```

---

## Step 6: Build APK in Android Studio

1. **Wait for Gradle sync** (bottom status bar)
2. If prompted, click **Sync Project with Gradle Files**
3. **Build** → **Rebuild Project**
4. **Run** (green play button) → Select your emulator

The app should launch with your Framer site wrapped!

---

## Testing Checklist

| Feature  | Test Action                    | Expected Result                  |
| -------- | ------------------------------ | -------------------------------- |
| Haptics  | Tap button with `TapVibration` | Vibration (physical device only) |
| Share    | Tap button with `ShareContent` | Native share sheet opens         |
| Camera   | Tap button with `OpenScanner`  | Camera opens, photo captured     |
| Settings | Tap button with `OpenSettings` | App settings screen opens        |

---

## Deployment

### Android APK (for testing)

1. In Android Studio: **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Find APK in: `android/app/build/outputs/apk/debug/app-debug.apk`
3. Transfer to device and install

### Android App Bundle (for Play Store)

1. **Build** → **Generate Signed Bundle / APK**
2. Create or use existing keystore
3. Upload `.aab` file to Play Console

### iOS (requires macOS)

```bash
npx cap add ios
npx cap sync ios
npx cap open ios
```

Build and archive in Xcode.

---

## Common Issues

### "npx cap" command not found

```bash
cd capacitor-app
npm install
```

### Changes not appearing after publish

1. Clear browser cache in emulator
2. Or: Uninstall and reinstall the app

### Gradle sync fails

1. Check internet connection
2. File → Invalidate Caches → Restart
3. Try **Sync Project with Gradle Files** again

### App crashes on launch

Check Logcat in Android Studio:

- Filter by your package name
- Look for JavaScript errors

---

## Next Steps

1. **Customize the app icon**: Replace images in `android/app/src/main/res/`
2. **Add splash screen**: Use `@capacitor/splash-screen`
3. **Enable more features**: Edit `wrapper.config.ts`
4. **Test on real device**: Connect via USB or wireless debugging
