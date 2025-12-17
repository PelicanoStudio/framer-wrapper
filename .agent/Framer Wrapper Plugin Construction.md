# **Master Prompt: Framer Wrapper Plugin Construction**

**Role:** You are a Senior React Developer and a specialist in the **Framer Plugins API**.

Objective: Create a Framer Plugin named "Framer Wrapper".  
This plugin acts as a bridge to convert Framer websites into native mobile apps. It automates the injection of native code bridges and generates interaction overrides for the designer, allowing a "Click & Build" experience.  
Context:  
The user is a designer, not a coder. The plugin must handle all technical complexity. The plugin communicates with an external "Shell" (a native iOS/Android wrapper) via a JavaScript Bridge.

## **Technical Constraints & API Usage**

* **Strict Adherence:** You must ONLY use the APIs found in the provided FRAMER\_API\_DOCS.md. Do not invent methods.  
* **Modern API:** Use framer.createCodeFile for overrides and framer.setCustomCode for injections.  
* **UI:** Use the standard framer.showUI method.

## **Step-by-Step Implementation Plan**

### **Phase 1: The Native Bridge Injection (The Core)**

We need to inject a script that allows the website to talk to the native app shell.

* **API to use:** framer.setCustomCode() (Documentation Section: Custom Code).  
* **Action:** Create a utility function injectBridge().  
* **Logic:**  
  1. Call framer.setCustomCode targeting location: "headEnd".  
  2. **HTML Content to Inject:**  
     * **Viewport Meta:** \<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"\> (Crucial to make it feel like an app, not a website).  
     * **CSS Styles:** Inject a \<style\> block:  
       * body { \-webkit-touch-callout: none; \-webkit-user-select: none; user-select: none; } (Prevents text selection).  
       * input, textarea { \-webkit-user-select: text; user-select: text; } (Re-enable for forms).  
     * **JS Bridge:** A script that initializes the communication channel:  
       window.FramerNative \= {  
           postMessage: function(action, payload) {  
               if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.framerWrapper) {  
                   window.webkit.messageHandlers.framerWrapper.postMessage(JSON.stringify({ action, payload }));  
               } else if (window.AndroidBridge) {  
                   window.AndroidBridge.postMessage(JSON.stringify({ action, payload }));  
               } else {  
                   console.log("Wrapper Bridge not found (Web Mode):", action, payload);  
               }  
           }  
       };

### **Phase 2: The Overrides Generator (The Interaction Layer)**

Instead of forcing the user to write code, the plugin generates a .tsx file with pre-made overrides.

* **API to use:** framer.createCodeFile and framer.getCodeFiles (Documentation Section: Code File API).  
* **Action:** Create a function ensureOverridesExist().  
* **Logic:**  
  1. Check if a file named NativeActions.tsx already exists using framer.getCodeFiles().  
  2. If it exists, do nothing (or offer to update).  
  3. If it doesn't exist, create it with framer.createCodeFile().  
  4. **File Content:** The file must export standard Framer Overrides.  
     * **Example Content:**  
       import { Override } from "framer"

       // Haptic Feedback  
       export function TapVibration(): Override {  
           return {  
               onTap: () \=\> {  
                   if (window.FramerNative) window.FramerNative.postMessage("haptics", "medium");  
               }  
           }  
       }

       // Open Camera  
       export function OpenScanner(): Override {  
           return {  
               onTap: () \=\> {  
                   if (window.FramerNative) window.FramerNative.postMessage("scanner", "open");  
               }  
           }  
       }

### **Phase 3: The Dashboard & Build Flow**

The UI where the user manages the project.

* **API to use:** framer.showUI, framer.getPublishInfo, framer.setPluginData.  
* **UI Structure (App.tsx):**  
  1. **Header:** "Framer Wrapper".  
  2. **Status Card:**  
     * "Bridge Status": Active (checked via framer.getCustomCode).  
     * "Overrides": Installed (checked via framer.getCodeFiles).  
  3. **Actions:**  
     * Button: "Inject/Update Bridge" (Triggers Phase 1).  
     * Button: "Generate Overrides" (Triggers Phase 2).  
  4. **Build Section:**  
     * Input: "App Name".  
     * Button: "Connect Account" (Mock login saving token to localStorage).  
     * Button: "Build App".  
* **Build Logic:**  
  * When "Build App" is clicked:  
    1. Call framer.getPublishInfo().  
    2. Check publishInfo.production.url. If null, alert "Please publish your site first".  
    3. Send the production.url \+ userID to the backend (Mock console.log for now).

## **Expected Output format**

Please provide the full code for:

1. src/App.tsx (The main UI and Logic).  
2. src/utils/bridge.ts (The injection logic).  
3. src/utils/overrides.ts (The file generation logic).