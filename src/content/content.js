// content.js - Scans the webpage for images, videos, and audio assets

function getFilename(url) {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname;
    const parts = path.split('/');
    const lastPart = parts[parts.length - 1];
    if (lastPart) {
      return lastPart;
    }
  } catch (e) {
    // Ignore invalid URLs
  }
  return 'media';
}

function getExtension(url) {
  try {
    const path = url.split(/[?#]/)[0];
    const part = path.split('/').pop() || '';
    if (part.includes('.')) {
      const ext = part.split('.').pop();
      if (ext && ext.length <= 5) {
        return ext.toLowerCase();
      }
    }
    const urlObj = new URL(url);
    const fm = urlObj.searchParams.get('fm') || urlObj.searchParams.get('format');
    if (fm && fm.length <= 5) {
      return fm.toLowerCase();
    }
    const auto = urlObj.searchParams.get('auto');
    if (auto === 'format') {
      return 'webp';
    }
  } catch (e) {
    // Ignore
  }
  return 'jpg';
}

function scanMedia() {
  const media = [];
  const urlsSeen = new Set();
  const rectsCache = new Map(); // Cache bounding rects to prevent layout thrashing
  
  // Extract potential page slug/ID from tab URL
  const pageUrl = window.location.href;
  const pathParts = pageUrl.split(/[?#]/)[0].split('/');
  const pageId = pathParts[pathParts.length - 1] || '';

  // Retrieve cached bounding client rect
  function getElementRect(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    if (rectsCache.has(el)) return rectsCache.get(el);
    const rect = el.getBoundingClientRect();
    rectsCache.set(el, rect);
    return rect;
  }

  function getElementScore(el, url, width, height) {
    let score = width * height; // Base score on size

    // 1. Check URL ID Match (useful for Unsplash / photo pages)
    if (pageId && pageId.length > 4 && url.includes(pageId)) {
      score += 10000000; // Massive priority boost
    }

    // 2. Check Viewport visibility and centeredness
    const rect = getElementRect(el);
    if (rect) {
      const isVisible = rect.width > 0 && rect.height > 0 &&
                        rect.top < window.innerHeight &&
                        rect.bottom > 0 &&
                        rect.left < window.innerWidth &&
                        rect.right > 0;
      
      if (isVisible) {
        // Distance from center of viewport
        const imgCenterY = rect.top + rect.height / 2;
        const imgCenterX = rect.left + rect.width / 2;
        const viewportCenterY = window.innerHeight / 2;
        const viewportCenterX = window.innerWidth / 2;
        
        const distY = imgCenterY - viewportCenterY;
        const distX = imgCenterX - viewportCenterX;
        const dist = Math.sqrt(distX * distX + distY * distY);
        
        const maxDist = Math.sqrt(window.innerWidth * window.innerWidth + window.innerHeight * window.innerHeight);
        const centerBonus = (1 - (dist / maxDist)) * 2000000;
        score += centerBonus;
      }
    }
    return score;
  }

  function addMedia(url, type, details = {}, element = null) {
    if (!url || url.startsWith('data:') || url.startsWith('blob:')) return;
    
    // Fast path: avoid expensive URL instantiation if we already saw the raw URL string
    if (urlsSeen.has(url)) return;

    try {
      const absoluteUrl = new URL(url, window.location.href).href;
      if (urlsSeen.has(absoluteUrl)) {
        urlsSeen.add(url);
        return;
      }
      urlsSeen.add(absoluteUrl);
      urlsSeen.add(url);

      const ext = getExtension(absoluteUrl);
      const width = details.width || 0;
      const height = details.height || 0;
      const score = getElementScore(element, absoluteUrl, width, height);
      
      media.push({
        id: absoluteUrl,
        url: absoluteUrl,
        filename: getFilename(absoluteUrl),
        type: type, // 'image' | 'video' | 'audio'
        extension: ext,
        score: score,
        ...details
      });
    } catch (e) {
      // Ignore invalid URLs
    }
  }

  // 1. Gather all standard <img> tags
  document.querySelectorAll('img').forEach(img => {
    const src = img.currentSrc || img.src;
    if (src) {
      addMedia(src, 'image', {
        width: img.naturalWidth || img.width || 0,
        height: img.naturalHeight || img.height || 0
      }, img);
    }
    if (img.srcset) {
      const candidates = img.srcset.split(',').map(s => s.trim().split(/\s+/)[0]);
      candidates.forEach(c => addMedia(c, 'image', {}, img));
    }
  });

  // 2. Gather <source> tags in <picture>
  document.querySelectorAll('picture source').forEach(source => {
    if (source.srcset) {
      const candidates = source.srcset.split(',').map(s => s.trim().split(/\s+/)[0]);
      const parent = source.parentElement || source;
      candidates.forEach(c => addMedia(c, 'image', {}, parent));
    }
  });

  // 3. Scan style elements / inline styles for background-image (optimized)
  document.querySelectorAll('[style]').forEach(el => {
    const bg = el.style.backgroundImage;
    if (bg && bg !== 'none') {
      const match = bg.match(/url\(['"]?([^'"]+)['"]?\)/);
      if (match && match[1]) {
        addMedia(match[1], 'image', {}, el);
      }
    }
  });

  // 4. Gather <video> tags
  document.querySelectorAll('video').forEach(video => {
    const src = video.src;
    const poster = video.getAttribute('poster') || '';
    const width = video.videoWidth || video.width || 0;
    const height = video.videoHeight || video.height || 0;

    if (src) {
      addMedia(src, 'video', { poster, width, height }, video);
    }

    // Check nested <source> tags
    video.querySelectorAll('source').forEach(source => {
      if (source.src) {
        addMedia(source.src, 'video', { poster, width, height }, video);
      }
    });
  });

  // 5. Gather <audio> tags
  document.querySelectorAll('audio').forEach(audio => {
    const src = audio.src;
    if (src) {
      addMedia(src, 'audio', {}, audio);
    }

    // Check nested <source> tags
    audio.querySelectorAll('source').forEach(source => {
      if (source.src) {
        addMedia(source.src, 'audio', {}, audio);
      }
    });
  });

  // Sort media list by calculated score in descending order
  media.sort((a, b) => b.score - a.score);

  return media;
}

// Listen for scan requests
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'SCAN_MEDIA') {
    const results = scanMedia();
    sendResponse({ success: true, media: results });
  }
  return true;
});
