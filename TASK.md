# Media Gallery Downloader – Development Task

## Project Overview

Build a modern Chrome Extension that allows users to visually browse and download media from any webpage.

Unlike existing download managers that simply list URLs or filenames, this extension should provide a beautiful gallery interface where users can preview images, videos, and audio before downloading.

The primary goal is **excellent user experience**, not simply downloading every resource.

---

# Tech Stack

## Core

* React 19
* JavaScript (No TypeScript)
* Vite
* Manifest V3

## Styling

* Tailwind CSS 4
* shadcn/ui
* Lucide React

## State Management

* Zustand

## Build

* @crxjs/vite-plugin

---

# Project Structure

```
media-gallery-extension/

public/
    manifest.json
    icons/

src/

    background/

    content/

    popup/

    components/

        Header.jsx
        Gallery.jsx
        ImageCard.jsx
        VideoCard.jsx
        AudioCard.jsx
        FilterBar.jsx
        SearchBar.jsx
        PreviewModal.jsx
        DownloadPanel.jsx

    hooks/

    services/

    store/

    utils/

    styles/

    App.jsx
    main.jsx
```

Keep the structure modular.

Every feature should live in its own file.

Avoid huge files.

---

# Design Goals

The extension should feel similar to a photo gallery application rather than a download manager.

Prioritize:

* Modern UI
* Large previews
* Fast performance
* Smooth animations
* Clean spacing
* Responsive layout
* Easy navigation

---

# UI Theme

Modern dark theme.

Rounded corners.

Soft shadows.

Subtle hover animations.

No outdated Chrome extension styling.

---

# Core Features

## Scan Current Page

Detect

* img
* picture
* source
* video
* audio
* CSS background-image (later)

Collect media information.

---

## Gallery

Display media as cards.

Each card should include

* Thumbnail
* Resolution
* File type
* File size (if available)
* Download button
* Selection checkbox

Never display only URLs.

---

## Preview

Clicking a card opens a preview modal.

Preview should show

* Large image
* Resolution
* URL
* MIME type
* Download button

For videos

* Video player
* Download

For audio

* Audio player
* Download

---

## Search

Live filtering.

Search by

* filename
* URL
* extension

---

## Filters

Media Type

* Images
* Videos
* Audio

Formats

* JPG
* PNG
* WEBP
* SVG
* GIF
* MP4
* WEBM
* MP3

Resolution filters

Size filters

---

## Downloads

Allow

* Download One
* Download Selected
* Download All Visible

Use Chrome Downloads API.

---

## Selection

Support

Select

Unselect

Select All

Clear Selection

Selection state should survive filtering.

---

# Future Features

Do NOT implement now.

Only design the architecture so these can be added later.

* Group same image with multiple resolutions
* Detect duplicate media
* Background image detection
* Infinite scrolling pages
* Right-click download
* Favorites
* Collections
* Download history
* Keyboard shortcuts
* Settings page
* Export media list

---

# Performance

The extension should remain smooth on pages with hundreds of media items.

Requirements

* Lazy render gallery items.
* Do not repeatedly scan the DOM unnecessarily.
* Memoize expensive calculations.
* Avoid unnecessary React re-renders.
* Keep component state localized where possible.
* Use React.memo where beneficial.
* Use useMemo and useCallback only when they provide measurable value.
* Clean up listeners and observers properly.

---

# React Guidelines

Use

* Functional Components
* Hooks

Preferred hooks

* useState
* useEffect
* useMemo
* useCallback
* useRef

Do not use class components.

---

# Zustand Store

Store only global state.

Examples

* media list
* selected items
* filters
* search text
* theme
* scan status

Avoid storing UI-only local state globally.

---

# Component Guidelines

Every component should have a single responsibility.

Avoid components larger than ~300 lines where practical.

Split reusable UI into smaller components.

---

# Code Quality

Requirements

* Clean architecture
* Reusable components
* No duplicated logic
* Small utility functions
* Clear naming
* Comments only where they explain intent, not obvious code

Avoid deeply nested code.

---

# Folder Responsibilities

background/

* Downloads
* Context menu
* Runtime messaging

content/

* Scan webpage
* Detect media
* Send media to popup

popup/

* React application

components/

* UI

services/

* Chrome API wrappers

utils/

* Helper functions

store/

* Zustand state

hooks/

* Custom React hooks

---

# UI Components

Create reusable components.

Examples

* Button
* Badge
* Card
* Modal
* Tabs
* Checkbox
* Search Input
* Empty State
* Loader
* Skeleton
* Tooltip

Use shadcn/ui whenever appropriate.

---

# Error Handling

Gracefully handle

* Broken images
* Missing URLs
* Failed downloads
* Unsupported media
* Permission errors

Never crash the extension.

---

# Accessibility

Use semantic HTML.

Keyboard navigation.

Visible focus states.

Meaningful aria labels where appropriate.

---

# Browser Support

Target Chromium browsers

* Chrome
* Edge
* Brave
* Opera

---

# Coding Style

* Use JavaScript only.
* Keep code readable.
* Avoid premature optimization.
* Avoid unnecessary dependencies.
* Prefer native browser APIs when possible.
* Follow consistent naming conventions.

---

# Development Phases

## Phase 1

Project setup

Manifest V3

React

Tailwind

shadcn/ui

Gallery

Image scanning

Download one image

Download selected images

---

## Phase 2

Videos

Audio

Search

Filters

Preview modal

---

## Phase 3

Performance improvements

Lazy rendering

Optimization

Responsive UI

---

## Phase 4

Architecture improvements

Prepare for future features without implementing them.

---

# Success Criteria

The finished extension should:

* Scan the active webpage for media.
* Present media in a visually appealing gallery.
* Allow users to preview media before downloading.
* Support individual and bulk downloads.
* Be modular, maintainable, and easy to extend.
* Provide a significantly better user experience than traditional media download extensions that only display filenames or URLs.
