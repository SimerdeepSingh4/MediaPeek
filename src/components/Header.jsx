import React from 'react'
import { useMediaStore } from '../store/mediaStore'
import { Download, CheckSquare, Square, Search, RefreshCw } from 'lucide-react'
import { Button } from './ui/button'

export default function Header() {
  const { 
    media, 
    selectedIds, 
    scanStatus, 
    searchText, 
    setSearchText, 
    selectAll, 
    deselectAll, 
    scanCurrentTab, 
    downloadSelected,
    getFilteredMedia
  } = useMediaStore()

  const filteredCount = getFilteredMedia().length
  const selectedCount = selectedIds.size

  const handleToggleSelectAll = () => {
    const filtered = getFilteredMedia()
    const allSelected = filtered.length > 0 && filtered.every(item => selectedIds.has(item.id))
    if (allSelected) {
      deselectAll()
    } else {
      selectAll()
    }
  }

  const isAllSelected = filteredCount > 0 && getFilteredMedia().every(item => selectedIds.has(item.id))

  const logoUrl = (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL)
    ? chrome.runtime.getURL('MediaPeek_logo.webp')
    : '/MediaPeek_logo.webp'

  return (
    <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={logoUrl} className="h-8 w-8 object-contain rounded-lg" alt="MediaPeek Logo" />
          <div>
            <h1 className="font-bold text-zinc-100 tracking-tight text-base">MediaPeek</h1>
            <p className="text-[10px] text-zinc-400">Visual Media Finder</p>
          </div>
        </div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={scanCurrentTab}
          disabled={scanStatus === 'scanning'}
          className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-full h-8 w-8 transition-all"
        >
          <RefreshCw className={`h-4 w-4 ${scanStatus === 'scanning' ? 'animate-spin text-indigo-400' : ''}`} />
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
        <input 
          type="text" 
          placeholder="Search by filename or extension..." 
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
        />
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleToggleSelectAll} 
            disabled={filteredCount === 0}
            className="h-7 px-2 hover:bg-zinc-800 hover:text-zinc-100 flex items-center gap-1 text-[11px]"
          >
            {isAllSelected ? <CheckSquare className="h-3.5 w-3.5 text-indigo-400" /> : <Square className="h-3.5 w-3.5" />}
            Select All
          </Button>
          <span className="text-zinc-600">|</span>
          <span>{selectedCount} / {filteredCount} selected</span>
        </div>

        <Button 
          size="sm" 
          onClick={downloadSelected}
          disabled={selectedCount === 0}
          className="h-7 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md flex items-center gap-1 shadow-lg shadow-indigo-600/10 font-medium transition-all"
        >
          <Download className="h-3 w-3" />
          Download
        </Button>
      </div>
    </header>
  )
}
