import React, { useEffect, useState, useRef, useCallback } from 'react'
import Header from './components/Header'
import FilterBar from './components/FilterBar'
import ImageCard from './components/ImageCard'
import VideoCard from './components/VideoCard'
import AudioCard from './components/AudioCard'
import PreviewModal from './components/PreviewModal'
import { useMediaStore } from './store/mediaStore'
import { FileQuestion, Loader2 } from 'lucide-react'

function App() {
  const { 
    scanStatus, 
    scanError, 
    scanCurrentTab, 
    getFilteredMedia, 
    selectedIds,
    favorites,
    toggleSelect,
    toggleFavorite,
    downloadSingle,
    searchText,
    typeFilter,
    selectedExtensions
  } = useMediaStore()

  const [previewItem, setPreviewItem] = useState(null)
  const [visibleCount, setVisibleCount] = useState(18)
  
  const observerRef = useRef(null)
  const sentinelRef = useRef(null)

  // Trigger scan on load
  useEffect(() => {
    scanCurrentTab()
  }, [scanCurrentTab])

  // Reset pagination when active filter settings or search query updates
  useEffect(() => {
    setVisibleCount(18)
  }, [searchText, typeFilter, selectedExtensions])

  const filteredMedia = getFilteredMedia()
  
  // Set up IntersectionObserver sentinel for lazy loading
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect()
    }

    const scrollContainer = document.querySelector('main')
    
    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisibleCount((prev) => Math.min(prev + 18, filteredMedia.length))
      }
    }, {
      root: scrollContainer,
      rootMargin: '100px', // Pre-fetch items 100px before they hit viewport
      threshold: 0.01
    })

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current)
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [filteredMedia.length])

  // Memoize card callbacks to prevent breaking child React.memo benefits
  const handleSelect = useCallback((id) => {
    toggleSelect(id)
  }, [toggleSelect])

  const handleFavorite = useCallback((id) => {
    toggleFavorite(id)
  }, [toggleFavorite])

  const handleDownload = useCallback((item) => {
    downloadSingle(item)
  }, [downloadSingle])

  const handlePreview = useCallback((item) => {
    setPreviewItem(item)
  }, [])

  // Lightbox navigation helpers
  const handlePrev = useCallback(() => {
    if (!previewItem) return
    const currentIndex = filteredMedia.findIndex(m => m.id === previewItem.id)
    if (currentIndex > 0) {
      setPreviewItem(filteredMedia[currentIndex - 1])
    }
  }, [previewItem, filteredMedia])

  const handleNext = useCallback(() => {
    if (!previewItem) return
    const currentIndex = filteredMedia.findIndex(m => m.id === previewItem.id)
    if (currentIndex !== -1 && currentIndex < filteredMedia.length - 1) {
      setPreviewItem(filteredMedia[currentIndex + 1])
    }
  }, [previewItem, filteredMedia])

  const renderCard = (item) => {
    const isSelected = selectedIds.has(item.id)
    const isFavorite = favorites.has(item.id)
    
    const cardProps = {
      key: item.id,
      item,
      isSelected,
      isFavorite,
      onSelect: handleSelect,
      onFavorite: handleFavorite,
      onDownload: handleDownload,
      onPreview: handlePreview
    }

    switch (item.type) {
      case 'image':
        return <ImageCard {...cardProps} />
      case 'video':
        return <VideoCard {...cardProps} />
      case 'audio':
        return <AudioCard {...cardProps} />
      default:
        return null
    }
  }

  // Slice list based on visible page window
  const visibleMediaSlice = filteredMedia.slice(0, visibleCount)

  // Determine pagination buttons status
  const previewIndex = previewItem ? filteredMedia.findIndex(m => m.id === previewItem.id) : -1
  const hasPrev = previewIndex > 0
  const hasNext = previewIndex !== -1 && previewIndex < filteredMedia.length - 1

  return (
    <div className="w-[600px] h-[550px] flex flex-col bg-zinc-950 text-zinc-50 overflow-hidden font-sans select-none">
      <Header />
      <FilterBar />

      {/* Main Gallery Area */}
      <main className="flex-1 overflow-y-auto p-4 bg-zinc-950 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
        {scanStatus === 'scanning' && (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            <p className="text-xs">Scanning active tab for media assets...</p>
          </div>
        )}

        {scanStatus === 'error' && (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center text-zinc-400 space-y-2">
            <p className="text-xs text-red-400 font-semibold">Scanning Failed</p>
            <p className="text-[11px] max-w-[80%]">{scanError}</p>
            <button 
              onClick={scanCurrentTab}
              className="mt-2 px-3 py-1.5 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 hover:text-zinc-100 rounded-lg text-[10px] font-medium transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {scanStatus === 'success' && filteredMedia.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-zinc-500">
            <FileQuestion className="h-10 w-10 stroke-[1.5]" />
            <p className="text-xs font-medium">No media files match your criteria</p>
            <p className="text-[10px] text-zinc-600">Try changing your filters or searching a different term.</p>
          </div>
        )}

        {scanStatus === 'success' && filteredMedia.length > 0 && (
          <>
            {/* Dynamic CSS Grid columns for responsive layout scaling */}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
              {visibleMediaSlice.map(item => renderCard(item))}
            </div>

            {/* Scroll Sentinel */}
            {visibleCount < filteredMedia.length && (
              <div 
                ref={sentinelRef} 
                className="h-10 flex items-center justify-center mt-4 text-zinc-600 text-[10px]"
              >
                <Loader2 className="h-4 w-4 animate-spin text-zinc-700" />
              </div>
            )}
          </>
        )}
      </main>

      {/* Preview Modal */}
      {previewItem && (
        <PreviewModal 
          item={previewItem} 
          onClose={() => setPreviewItem(null)}
          onDownload={handleDownload}
          onPrev={hasPrev ? handlePrev : null}
          onNext={hasNext ? handleNext : null}
        />
      )}
    </div>
  )
}

export default App
