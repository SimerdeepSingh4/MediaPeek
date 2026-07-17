import { create } from 'zustand'

export const useMediaStore = create((set, get) => ({
  media: [],
  selectedIds: new Set(),
  favorites: new Set(),
  scanStatus: 'idle', // 'idle' | 'scanning' | 'success' | 'error'
  scanError: null,
  searchText: '',
  typeFilter: 'all', // 'all' | 'image' | 'video' | 'audio'
  selectedExtensions: new Set(),
  settings: {
    defaultFolder: 'MediaPeek',
    autoClosePopup: false
  },
  downloadLogs: [],
  
  setSearchText: (text) => set({ searchText: text }),
  setTypeFilter: (type) => set({ typeFilter: type }),
  
  toggleExtensionFilter: (ext) => set((state) => {
    const newSelected = new Set(state.selectedExtensions);
    if (newSelected.has(ext)) {
      newSelected.delete(ext);
    } else {
      newSelected.add(ext);
    }
    return { selectedExtensions: newSelected };
  }),
  
  clearFilters: () => set({ typeFilter: 'all', selectedExtensions: new Set(), searchText: '' }),
  
  toggleSelect: (id) => set((state) => {
    const newSelected = new Set(state.selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    return { selectedIds: newSelected };
  }),

  toggleFavorite: (id) => set((state) => {
    const newFavorites = new Set(state.favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    return { favorites: newFavorites };
  }),

  updateSettings: (newSettings) => set((state) => ({
    settings: { ...state.settings, ...newSettings }
  })),
  
  selectAll: () => set((state) => {
    const filtered = get().getFilteredMedia();
    const newSelected = new Set(state.selectedIds);
    filtered.forEach(item => newSelected.add(item.id));
    return { selectedIds: newSelected };
  }),
  
  deselectAll: () => set((state) => {
    const filtered = get().getFilteredMedia();
    const newSelected = new Set(state.selectedIds);
    filtered.forEach(item => newSelected.delete(item.id));
    return { selectedIds: newSelected };
  }),
  
  clearSelection: () => set({ selectedIds: new Set() }),

  getAvailableExtensions: () => {
    const { media, typeFilter } = get();
    const exts = new Set();
    media.forEach(item => {
      if (typeFilter === 'all' || item.type === typeFilter) {
        if (item.extension) {
          exts.add(item.extension.toLowerCase());
        }
      }
    });
    return Array.from(exts).sort();
  },

  // Future feature placeholder: Group same images with multiple resolutions/detect duplicates
  getDuplicates: () => {
    const { media } = get();
    const groups = {};
    media.forEach(item => {
      // Grouping by filename as a simple criteria
      const key = item.filename || 'unknown';
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    // Return only groups that have duplicates (more than 1 item)
    return Object.fromEntries(
      Object.entries(groups).filter(([_, items]) => items.length > 1)
    );
  },
  
  getFilteredMedia: () => {
    const { media, searchText, typeFilter, selectedExtensions } = get();
    return media.filter(item => {
      // 1. Text Search
      if (searchText) {
        const lower = searchText.toLowerCase();
        const matchesText = (
          (item.filename && item.filename.toLowerCase().includes(lower)) ||
          (item.url && item.url.toLowerCase().includes(lower)) ||
          (item.extension && item.extension.toLowerCase().includes(lower))
        );
        if (!matchesText) return false;
      }
      
      // 2. Type Filter
      if (typeFilter !== 'all' && item.type !== typeFilter) {
        return false;
      }
      
      // 3. Extension Filter
      if (selectedExtensions.size > 0 && !selectedExtensions.has(item.extension?.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  },

  scanCurrentTab: async () => {
    set({ scanStatus: 'scanning', scanError: null });
    
    if (typeof chrome === 'undefined' || !chrome.tabs) {
      // Large mock database containing 30 items for verification scroll and filtering
      setTimeout(() => {
        const mockMedia = [];
        
        // 20 Images
        for (let i = 1; i <= 20; i++) {
          mockMedia.push({
            id: `img_${i}`,
            url: `https://images.unsplash.com/photo-${1579546929518 + i * 1000}?auto=format&fit=crop&w=300&q=80`,
            filename: `landscape_photo_${i}.jpg`,
            type: 'image',
            width: 1920,
            height: 1080,
            extension: i % 2 === 0 ? 'jpg' : 'png'
          });
        }
        
        // 5 Videos
        const videoSources = [
          'https://www.w3schools.com/html/mov_bbb.mp4',
          'https://www.w3schools.com/html/movie.mp4'
        ];
        for (let i = 1; i <= 5; i++) {
          mockMedia.push({
            id: `vid_${i}`,
            url: videoSources[(i - 1) % videoSources.length],
            filename: `video_recording_${i}.mp4`,
            type: 'video',
            width: 640,
            height: 360,
            extension: 'mp4',
            poster: `https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=300&q=80`
          });
        }
        
        // 5 Audios
        for (let i = 1; i <= 5; i++) {
          mockMedia.push({
            id: `aud_${i}`,
            url: 'https://www.w3schools.com/html/horse.mp3',
            filename: `audio_track_${i}.mp3`,
            type: 'audio',
            extension: 'mp3'
          });
        }
        
        set({
          media: mockMedia,
          scanStatus: 'success'
        });
      }, 800);
      return;
    }

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) {
        throw new Error('No active tab found');
      }

      const sendMessage = () => {
        return new Promise((resolve, reject) => {
          chrome.tabs.sendMessage(tab.id, { action: 'SCAN_MEDIA' }, (response) => {
            if (chrome.runtime.lastError) {
              reject(chrome.runtime.lastError);
            } else if (response && response.success) {
              resolve(response.media);
            } else {
              reject(new Error('Failed to scan page'));
            }
          });
        });
      };

      try {
        const mediaList = await sendMessage();
        set({ media: mediaList, scanStatus: 'success' });
      } catch (err) {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });
        const mediaList = await sendMessage();
        set({ media: mediaList, scanStatus: 'success' });
      }

    } catch (error) {
      console.error('Scanning failed:', error);
      set({ scanStatus: 'error', scanError: error.message });
    }
  },

  downloadSingle: async (item) => {
    const { settings } = get();
    if (typeof chrome === 'undefined' || !chrome.runtime) {
      console.log('Mock downloading:', item.url);
      set((state) => ({
        downloadLogs: [...state.downloadLogs, { id: item.id, url: item.url, time: new Date().toISOString(), status: 'success' }]
      }));
      return;
    }
    
    const folder = settings.defaultFolder || 'MediaPeek';
    chrome.runtime.sendMessage({
      action: 'DOWNLOAD_MEDIA',
      url: item.url,
      filename: `${folder}/${item.filename}`
    }, (response) => {
      set((state) => ({
        downloadLogs: [
          ...state.downloadLogs, 
          { 
            id: item.id, 
            url: item.url, 
            time: new Date().toISOString(), 
            status: response && response.success ? 'success' : 'failed',
            error: response ? response.error : 'Unknown'
          }
        ]
      }));
    });
  },

  downloadSelected: async () => {
    const { media, selectedIds, downloadSingle } = get();
    const itemsToDownload = media.filter(item => selectedIds.has(item.id));
    for (const item of itemsToDownload) {
      await downloadSingle(item);
    }
  }
}))
