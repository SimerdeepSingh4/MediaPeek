import React from 'react'
import { useMediaStore } from '../store/mediaStore'
import { Film, Image as ImageIcon, Music, Layers } from 'lucide-react'

export default function FilterBar() {
  const { 
    typeFilter, 
    setTypeFilter, 
    selectedExtensions, 
    toggleExtensionFilter, 
    getAvailableExtensions 
  } = useMediaStore()

  const availableExtensions = getAvailableExtensions()

  const types = [
    { id: 'all', label: 'All', icon: Layers },
    { id: 'image', label: 'Images', icon: ImageIcon },
    { id: 'video', label: 'Videos', icon: Film },
    { id: 'audio', label: 'Audio', icon: Music },
  ]

  return (
    <div className="px-4 py-2 bg-zinc-950 border-b border-zinc-900 space-y-2">
      {/* Media Type Tabs */}
      <div className="flex gap-1.5 bg-zinc-900/60 p-0.5 rounded-lg">
        {types.map(t => {
          const Icon = t.icon
          const isActive = typeFilter === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTypeFilter(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-medium transition-all ${
                isActive 
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3 w-3" />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Dynamic Extension Pills */}
      {availableExtensions.length > 0 && (
        <div className="flex flex-wrap gap-1 items-center py-1 max-h-[36px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
          <span className="text-[10px] text-zinc-500 mr-1 font-semibold uppercase tracking-wider sticky top-0 bg-zinc-950">Formats:</span>
          {availableExtensions.map(ext => {
            const isActive = selectedExtensions.has(ext)
            return (
              <button
                key={ext}
                onClick={() => toggleExtensionFilter(ext)}
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold border transition-all ${
                  isActive 
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {ext.toUpperCase()}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
