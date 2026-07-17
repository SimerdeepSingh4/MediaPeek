# MediaPeek 📸 🎥 🎵

**MediaPeek** is a modern, high-performance visual media downloader and gallery Chrome Extension (Manifest V3) built with React 19, Zustand, and Tailwind CSS 4. 

Unlike traditional download managers that present lists of cryptic URLs, MediaPeek scans the active tab to construct an interactive, media-rich grid layout where users can preview images, play videos, listen to audio files, and download items individually or in bulk.

---

## Key Features

- **Multi-Media Scanner**: Custom lightweight scanner ([content.js](src/content/content.js)) that scans the active tab's DOM for images (`<img>`, `<picture>`, style-defined backgrounds), video sources, and audio files.
- **Dynamic Filter Bar**: Real-time filtering by media types (Images, Videos, Audio) and dynamic extension pills (JPG, WEBP, MP4, MP3, etc.) computed on the fly.
- **Scroll-based Lazy Rendering**: Custom `IntersectionObserver` sentinel pagination loads cards in chunks of 18 as you scroll, keeping memory consumption low and scrolling butter-smooth on media-heavy pages.
- **Responsive Fluid Grid**: Self-adjusting layout using CSS Grid auto-fill rules that scale the cards from 1 to 5 columns depending on the extension popup, side panel, or full-tab width.
- **High-Fidelity Preview Lightbox**: Interactive modal offering full-size views, keyboard control shortcuts (`ArrowLeft` / `ArrowRight` to paginate, `Escape` to close), and direct image URL copying.
- **Service Worker Downloader**: Handles concurrent and sequenced downloads in the background worker ([background.js](src/background/background.js)) utilizing the `chrome.downloads` API.
- **Development Sandbox**: Automatically falls back to high-fidelity mock data (images, HTML5 video clips, and audio tracks) when run via local dev server outside an extension context.

---

## Tech Stack

- **Framework**: React 19 (Functional Components + Hooks)
- **State Management**: Zustand 5 (global actions, filters, selection, and favorites)
- **Bundler & Build Tool**: Vite 8 (customized multi-entry rollup compilation)
- **Styles**: Tailwind CSS 4 & `@fontsource-variable/geist`
- **Iconography**: Lucide React
- **Extension API**: Manifest V3 (using Scripting and Downloads permission model)

---

## Project Structure

```text
media-peek/
├── public/
│   ├── manifest.json      # Extension metadata, service worker registry & script loading rules
│   └── favicon.svg        # App logo asset
├── src/
│   ├── background/
│   │   └── background.js  # Service worker handling chrome.downloads interactions
│   ├── content/
│   │   └── content.js     # Tab scanner script injected dynamically to fetch media assets
│   ├── components/
│   │   ├── Header.jsx      # Navigation, live text searching, and batch action triggers
│   │   ├── FilterBar.jsx   # Media category tabs and format extension pills
│   │   ├── ImageCard.jsx   # Visual image card with favorite stars and selection hooks
│   │   ├── VideoCard.jsx   # Video card displaying poster frame or custom play indicator
│   │   ├── AudioCard.jsx   # Stylized waveform representation for audio tracks
│   │   └── PreviewModal.jsx# Lightbox modal with video/audio players & keyboard listeners
│   ├── store/
│   │   └── mediaStore.js  # State store managing scanning status, filters, selections, settings
│   ├── App.jsx            # Main coordinator rendering grids, lazy sentinel loader
│   ├── main.jsx           # React app mount entry point
│   └── index.css          # Tailwind CSS layer declarations
├── vite.config.js         # Build configuration mapping extension assets outputs
└── components.json        # shadcn UI system schema
```

---

## Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org) installed on your system.

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Sandbox
To test and preview the React UI components in a standard browser tab (uses mock data):
```bash
npm run dev
```

### 3. Build for Production
To bundle and compile the React application, background workers, and content scanners:
```bash
npm run build
```
This command compiles and bundles the extension into the root **`dist/`** directory.

---

## Loading into Google Chrome

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Toggle on **Developer mode** using the switch in the top-right corner.
3. Click the **Load unpacked** button in the top-left corner.
4. Select the **`dist`** folder located in the root of this project repository (`d:\MediaPeek\dist`).
5. Pin **MediaPeek** from the extension menu to start scanning and downloading media on any website!
