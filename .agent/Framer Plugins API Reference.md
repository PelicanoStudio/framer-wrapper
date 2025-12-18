# **Framer Plugins API Reference (Full)**

This document is a comprehensive reference for the Framer Plugins API, based on the official documentation. It details all available methods, interfaces, and concepts required to build plugins.

## **1\. Getting Started & Architecture**

### **Plugin Architecture**

A plugin is a small web application (React by default) running inside a secure iframe within Framer. It interacts with the editor via the framer global API.

- **UI:** Plugins can have a floating window UI or run headless.
- **Async Nature:** Communication with the editor is asynchronous. Most data retrieval methods return Promises (e.g., await framer.getSelection()).
- **Sandboxing:** Plugins run in a unique origin and cannot directly access the DOM of the Framer editor.

### **Modes**

Plugins can run in specific contexts defined in framer.json. The mode determines which APIs are available.

- canvas: Default mode. Launched from the canvas.
- code: Launched when editing a code file.
- image / editImage: Launched from the image picker.
- collection / configureManagedCollection: Launched from the CMS.
- syncManagedCollection: For syncing data (often runs headless).

**Checking the Mode:**

if (framer.mode \=== "image") { /\* ... \*/ }

## **2\. Core API Reference**

### **2.1. Plugin UI & Lifecycle**

Methods to control the plugin window and lifecycle.

- **framer.showUI(options)**: Shows the plugin window.
  - options:
    - position: "top left", "center", etc.
    - width, height: Number (pixels).
    - minWidth, minHeight, maxWidth, maxHeight.
    - resizable: boolean | "width" | "height".
- **framer.hideUI()**: Hides the window but keeps the plugin running (background task).
- **framer.closePlugin(message?, options?)**: Terminates the plugin.
  - message: String to show in a toast.
  - options: { variant: "success" | "info" | "error" }.
- **framer.notify(message, options)**: Shows a toast notification without closing.
  - options: { durationMs, variant, button: { text, onClick } }.

### **2.2. Custom Code API (Injections)**

Allows plugins to install global scripts/HTML into the published site. **Critical for "Wrapper" plugins.**

- **framer.setCustomCode(options)**:
  - options:
    - html: String (The code to inject, e.g., \<script\>...\</script\>). Set to null to remove.
    - location: "headStart", "headEnd", "bodyStart", or "bodyEnd".
- **framer.getCustomCode()**: Returns the current custom code configuration.
- **framer.subscribeToCustomCode(callback)**: Listen for changes.

### **2.3. Code File API (Overrides & Components)**

Manage .tsx files programmatically. **Critical for generating Overrides.**

- **framer.createCodeFile()**: Creates a new code file in the project.
- **framer.getCodeFiles()**: Returns an array of CodeFile objects.
- **framer.getCodeFile(id)**: Gets a specific file.
- **framer.subscribeToCodeFiles(cb)**: Listen for file creation/deletion.
- **CodeFile Object Methods:**
  - codeFile.setFileContent(content): Replaces the file content (string).
  - codeFile.getContent(): Gets current content.
  - codeFile.rename(name): Renames the file.
  - codeFile.remove(): Deletes the file.
  - codeFile.getVersions(): Gets history.

### **2.4. Data Storage**

Persist data across sessions.

- **Project Level (Shared):**
  - framer.setPluginData(key, value): Stores a string (max 4KB total for project data).
  - framer.getPluginData(key): Retrieves data.
  - framer.getPluginDataKeys(): Lists keys.
- **Node Level (Specific Layer):**
  - node.setPluginData(key, value): Stores data on a specific node/layer.
  - node.getPluginData(key).
- **User Level (Private):**
  - Use localStorage or sessionStorage within the plugin iframe for tokens/preferences.

### **2.5. Site Information**

- **framer.getPublishInfo()**: Returns information about the published site.
  - production: { url: string, deploymentTime: number, optimizationStatus: string }.
  - staging: { url: string }.
  - _Returns null if not published._

### **2.6. User API**

- **framer.getCurrentUser()**: Returns:
  - id: String (Unique ID).
  - name: String.
  - avatarUrl: String (URL).
  - initials: String.

## **3\. Canvas & Nodes API**

### **3.1. Selection & Navigation**

- **framer.getSelection()**: Returns Promise\<CanvasNode\[\]\>.
- **framer.setSelection(nodeIds)**: Selects nodes by ID.
- **framer.subscribeToSelection(cb)**: Real-time selection updates.
- **framer.zoomIntoView(nodeIds)**: Pans/Zooms viewport to nodes.
- **framer.navigateTo(target, opts)**: detailed navigation to nodes or CMS items.

### **3.2. Node Operations**

Methods available on framer or individual CanvasNode instances.

- **Creation:**
  - framer.createFrameNode(attributes)
  - framer.addText(text)
  - framer.addSVG({ svg, name })
  - framer.addImage(options)
  - framer.addComponentInstance({ url, attributes })
- **Manipulation:**
  - node.setAttributes(attributes): Update props (x, y, opacity, visible, etc.).
  - node.cloneNode()
  - node.remove()
  - node.getRect(): Returns { x, y, width, height }.
  - node.getChildren() / node.getParent()
- Traits (Capability Checks):  
  Always use traits to check if a node supports an operation.
  - isTextNode(node), isFrameNode(node), isCodeComponentNode(node).
  - supportsRotation(node), supportsOpacity(node), supportsLayout(node).

## **4\. CMS API**

For reading and writing to Framer's Content Management System.

- **Collections:**
  - framer.getCollections(): List all collections.
  - framer.getActiveCollection(): Get the one currently open.
  - framer.getManagedCollections(): Get collections owned by this plugin.
- **Collection Operations:**
  - collection.getFields(): Returns schema (ID, name, type).
  - collection.getItems(): Returns all items.
  - collection.addItems(items): Creates or updates items.
  - collection.removeItems(ids): Deletes items.
  - collection.addFields(fields): Creates new columns (Managed collections only).
- **Field Types:** string, boolean, date, number, image, link, color, formattedText (HTML/Markdown), option (Enum), collectionReference.

## **5\. Assets & Styles**

### **5.1. Assets**

- **framer.uploadImage(file)**: Uploads a file object to Framer's CDN. Returns an ImageAsset.
- **framer.uploadFile(file)**: Uploads generic files (e.g. videos).
- **framer.setImage(imageAsset)**: Sets the image of the selected node.

### **5.2. Styles (Design Tokens)**

- **framer.getColorStyles()** / framer.getTextStyles(): Retrieve shared styles.
- **framer.createColorStyle(attributes)**: Create new shared colors.
- **style.setAttributes(attrs)**: Update style values (supports Light/Dark mode).

## **6\. Permissions & Security**

### **Permissions API (CRITICAL)**

> **⚠️ IMPORTANT:** Framer plugins are strict about permissions. You MUST check permissions BEFORE calling protected methods.

Plugins can only do what the user is allowed to do. Protected methods will throw `FramerPluginError` if permission is missing.

**Protected Methods List (Common):**

- `setCustomCode` - Requires site editing permissions
- `createCodeFile` - Requires code editing permissions
- `setAttributes` - Requires canvas editing permissions (for modifying layer properties)
- `addText`, `addSVG`, `addImage` - Requires canvas editing permissions
- `Collection.addItems`, `Collection.removeItems` - Requires CMS permissions
- `ManagedCollection.*` - Requires CMS management permissions

**Checking Permissions:**

- **framer.isAllowedTo(methodName)**: Returns boolean synchronously.
  - Can check multiple: `framer.isAllowedTo("addText", "addImage")` returns true only if ALL are allowed.
  - For class methods use prefix: `framer.isAllowedTo("CollectionItem.remove")`
- **framer.subscribeToIsAllowedTo(methodName, cb)**: Subscribe to permission changes.
- **useIsAllowedTo (React Hook)**: Recommended for React components.

**Best Practice Pattern:**

```tsx
import { framer, useIsAllowedTo } from "framer-plugin";

function MyComponent() {
  // Hook pattern - auto-updates on permission changes
  const canSetCustomCode = useIsAllowedTo("setCustomCode");
  const canCreateCodeFile = useIsAllowedTo("createCodeFile");

  const handleAction = async () => {
    // Always check before calling
    if (!framer.isAllowedTo("setCustomCode")) {
      framer.notify("Permission denied: Cannot modify custom code", {
        variant: "error",
      });
      return;
    }
    await framer.setCustomCode({
      html: "<script>...</script>",
      location: "headEnd",
    });
  };

  return (
    <button disabled={!canSetCustomCode} onClick={handleAction}>
      Inject Code
    </button>
  );
}
```

**Error Handling:**

A `FramerPluginError` will be thrown if you call a protected method without permission. A toast will show "Insufficient permissions, you need X".

### **Authentication (OAuth)**

- Standard window.open + postMessage does **not** work for local apps/plugins in Framer.
- **Required Flow:**
  1. Plugin requests a unique Read Key from an external backend.
  2. Plugin opens auth URL (window.open).
  3. User logs in on the external browser.
  4. External backend stores tokens associated with the Read Key.
  5. Plugin polls the backend using the Read Key to retrieve tokens.
  6. Plugin stores tokens in localStorage.

## **7\. UI Styling (CSS Variables)**

Plugins should match the Framer Editor theme. Use these CSS variables:

- --framer-color-bg: Main background.
- --framer-color-bg-secondary: Secondary background.
- --framer-color-text: Main text color.
- --framer-color-text-secondary: Subtitles/labels.
- --framer-color-tint: Brand accent color (Blue).
- --framer-color-divider: Border color.
- **Theme Detection:** document.body.dataset.framerTheme is "light" or "dark".

## **8\. API Corrections & Notes**

### **createCodeFile Signature**

The correct signature for creating code files:

```typescript
// Correct signature (requires name and code)
await framer.createCodeFile(name: string, code: string, options?: { type?: "component" | "override" })

// Example
await framer.createCodeFile("MyOverrides.tsx", `import { Override } from "framer"...`)
```

### **framer.json Configuration**

The plugin manifest file supports:

```json
{
  "id": "unique-plugin-id",
  "name": "Plugin Display Name",
  "modes": ["canvas", "code", "collection"],
  "icon": "/icon.svg"
}
```

### **Available Modes**

| Mode                         | Description          | Launch Context              |
| ---------------------------- | -------------------- | --------------------------- |
| `canvas`                     | Default mode         | Plugin menu on canvas       |
| `code`                       | Code editor mode     | When editing code files     |
| `image`                      | Image picker mode    | Asset picker                |
| `editImage`                  | Edit existing image  | Image context menu          |
| `collection`                 | CMS collection mode  | CMS panel                   |
| `configureManagedCollection` | Configure synced CMS | Managed collection settings |
| `syncManagedCollection`      | Background sync      | Automatic/scheduled         |

## **9\. FrameNode Attributes Reference (Discovered)**

> **📋 NOTE:** This is a complete list of attributes available on `FrameNode` objects, discovered through runtime testing. These can be read and modified via `node.setAttributes()`.

### **Identity & State**

| Attribute    | Type    | Description                                          |
| ------------ | ------- | ---------------------------------------------------- |
| `id`         | string  | Unique node identifier (read-only)                   |
| `originalId` | string  | Original ID before cloning (read-only)               |
| `__class`    | string  | Node type: "FrameNode", "TextNode", etc. (read-only) |
| `name`       | string  | Layer name shown in panel                            |
| `visible`    | boolean | Layer visibility                                     |
| `locked`     | boolean | Prevent editing                                      |

### **Visual Properties**

| Attribute            | Type        | Description            |
| -------------------- | ----------- | ---------------------- |
| `opacity`            | number      | 0-1 transparency       |
| `backgroundColor`    | string/null | Background color       |
| `backgroundImage`    | object/null | Background image asset |
| `backgroundGradient` | object/null | Gradient fill          |
| `border`             | object/null | Border styling         |
| `borderRadius`       | string      | e.g., "8px" or "50%"   |
| `rotation`           | number      | Degrees                |
| `imageRendering`     | string/null | Rendering mode         |

### **Positioning**

| Attribute                        | Type        | Description                     |
| -------------------------------- | ----------- | ------------------------------- |
| `position`                       | string      | "relative", "absolute", "fixed" |
| `top`, `right`, `bottom`, `left` | string/null | Position offsets                |
| `centerX`, `centerY`             | string/null | Center positioning              |
| `zIndex`                         | number/null | Stack order                     |

### **Sizing**

| Attribute                | Type        | Description                   |
| ------------------------ | ----------- | ----------------------------- |
| `width`, `height`        | string      | e.g., "120px", "100%", "auto" |
| `minWidth`, `maxWidth`   | string/null | Width constraints             |
| `minHeight`, `maxHeight` | string/null | Height constraints            |
| `aspectRatio`            | number/null | Width/height ratio            |

### **Layout (Flex/Stack)**

| Attribute                            | Type         | Description                           |
| ------------------------------------ | ------------ | ------------------------------------- |
| `layout`                             | string/null  | Layout mode                           |
| `gap`                                | string/null  | Child spacing                         |
| `padding`                            | object/null  | Internal padding                      |
| `overflow`, `overflowX`, `overflowY` | string       | "visible", "hidden", "scroll", "clip" |
| `stackDirection`                     | string/null  | "horizontal", "vertical"              |
| `stackDistribution`                  | string/null  | Main axis alignment                   |
| `stackAlignment`                     | string/null  | Cross axis alignment                  |
| `stackWrapEnabled`                   | boolean/null | Allow wrapping                        |

### **Grid Layout**

| Attribute                                                  | Type        | Description          |
| ---------------------------------------------------------- | ----------- | -------------------- |
| `gridColumnCount`, `gridRowCount`                          | number/null | Grid dimensions      |
| `gridColumnWidth`, `gridRowHeight`                         | string/null | Cell sizes           |
| `gridColumnWidthType`, `gridRowHeightType`                 | string/null | Sizing mode          |
| `gridColumnMinWidth`                                       | string/null | Minimum column width |
| `gridAlignment`                                            | string/null | Content alignment    |
| `gridItemColumnSpan`, `gridItemRowSpan`                    | number/null | Item spanning        |
| `gridItemFillCellWidth`, `gridItemFillCellHeight`          | boolean     | Fill behavior        |
| `gridItemHorizontalAlignment`, `gridItemVerticalAlignment` | string/null | Item alignment       |

### **Links & Interactions**

| Attribute          | Type         | Description          |
| ------------------ | ------------ | -------------------- |
| `link`             | string/null  | Navigation URL       |
| `linkOpenInNewTab` | boolean/null | Target behavior      |
| `gesture`          | object/null  | Gesture interactions |

### **Variants & Breakpoints**

| Attribute             | Type        | Description               |
| --------------------- | ----------- | ------------------------- |
| `isVariant`           | boolean     | Is this a variant layer   |
| `isPrimaryVariant`    | boolean     | Is the default variant    |
| `isBreakpoint`        | boolean     | Is a breakpoint layer     |
| `isPrimaryBreakpoint` | boolean     | Is the default breakpoint |
| `inheritsFromId`      | string/null | Parent variant ID         |

## **10\. Limitations & Known Issues**

### **Properties NOT Available via Plugin API**

> **❌ NOT ACCESSIBLE:** The following properties exist internally in Framer but cannot be set via `setAttributes()`:

- `codeOverride` - Code overrides must be applied manually through the Framer UI
- `componentId` - Component assignment is read-only
- Animation/transition properties
- Variant triggers

### **Working Around Override Limitations**

Since programmatic override application is not possible, the recommended workflow is:

1. **Generate the override code file** via `framer.createCodeFile()`
2. **Provide clear instructions** to the user on how to apply overrides manually
3. **Use the Code Overrides dropdown** in Framer's right panel

This is the standard approach used by all Framer plugins that work with code overrides.
