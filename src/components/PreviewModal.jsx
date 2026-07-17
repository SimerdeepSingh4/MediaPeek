import React, { useEffect, useState } from 'react'
import { X, Download, Copy, ExternalLink, Check, Music, ChevronLeft, ChevronRight } from 'lucide-react'

export default function PreviewModal({ item, onClose, onDownload, onPrev, onNext }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft' && onPrev) {
        onPrev()
      } else if (e.key === 'ArrowRight' && onNext) {
        onNext()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, onPrev, onNext])

  if (!item) return null

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(item.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (e) {
      console.error('Failed to copy URL:', e)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-sm animate-fade-in">
      {/* Click outside target */}
      <div className="absolute inset-0 cursor-default" onClick={onClose}></div>

      {/* Floating navigation chevrons */}
      {onPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          className="absolute left-6 top-1/2 -translate-y-1/2 p-2 rounded-full bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all z-50 shadow-lg"
          title="Previous (Left Arrow)"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {onNext && (
        <button
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          className="absolute right-6 top-1/2 -translate-y-1/2 p-2 rounded-full bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all z-50 shadow-lg"
          title="Next (Right Arrow)"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      <div 
        className="relative w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-900">
          <div className="flex flex-col min-w-0">
            <h3 className="text-xs font-bold text-zinc-100 truncate pr-4" title={item.filename}>{item.filename}</h3>
            {item.type === 'image' && item.width && item.height && (
              <span className="text-[10px] text-zinc-400 font-mono">{item.width} × {item.height} pixels</span>
            )}
            {item.type === 'video' && item.width && item.height && (
              <span className="text-[10px] text-zinc-400 font-mono">Video • {item.width} × {item.height}</span>
            )}
            {item.type === 'audio' && (
              <span className="text-[10px] text-zinc-400 font-mono">Audio Track</span>
            )}
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Media Preview Box */}
        <div className="flex-1 bg-zinc-950 p-6 flex items-center justify-center overflow-auto min-h-[250px]">
          {item.type === 'video' ? (
            <video 
              key={item.url} // Force reload player when URL changes
              src={item.url} 
              controls 
              autoPlay
              className="max-w-full max-h-[45vh] rounded shadow-lg focus:outline-none"
              poster={item.poster || undefined}
            />
          ) : item.type === 'audio' ? (
            <div className="w-full max-w-sm flex flex-col items-center gap-4 py-8 px-4 bg-zinc-900/50 border border-zinc-800 rounded-xl shadow-inner">
              <div className="p-4 bg-indigo-600/10 rounded-full text-indigo-400">
                <Music className="h-8 w-8 animate-pulse" />
              </div>
              <audio 
                key={item.url} // Force reload player when URL changes
                src={item.url} 
                controls 
                autoPlay
                className="w-full focus:outline-none"
              />
            </div>
          ) : (
            <img 
              src={item.url} 
              alt={item.filename}
              className="max-w-full max-h-[45vh] object-contain rounded shadow-lg"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%233f3f46" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
              }}
            />
          )}
        </div>

        {/* Actions / Info Panel */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/50 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0 bg-zinc-950 px-3 py-2 rounded-lg border border-zinc-800 text-[10px] text-zinc-400 truncate select-all font-mono">
              {item.url}
            </div>
            
            <button 
              onClick={handleCopyUrl}
              className="p-2 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg border border-zinc-700 transition-colors"
              title="Copy URL"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            
            <a 
              href={item.url} 
              target="_blank" 
              rel="noreferrer" 
              className="p-2 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg border border-zinc-700 transition-colors"
              title="Open in new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <button 
            onClick={() => onDownload(item)}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/20 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Download Original File
          </button>
        </div>
      </div>
    </div>
  )
}
