import React from 'react'
import { Download, Check, Play, Star } from 'lucide-react'

const VideoCard = React.memo(({ item, isSelected, isFavorite, onSelect, onFavorite, onDownload, onPreview }) => {
  return (
    <div 
      className={`group relative bg-zinc-900 border ${
        isSelected ? 'border-indigo-500 shadow-md shadow-indigo-500/10' : 'border-zinc-800'
      } rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:border-zinc-700`}
      onClick={() => onPreview(item)}
    >
      {/* Aspect Ratio Box */}
      <div className="relative aspect-square w-full bg-zinc-950 flex items-center justify-center overflow-hidden">
        {item.poster ? (
          <img 
            src={item.poster} 
            alt={item.filename}
            loading="lazy"
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-zinc-600 group-hover:text-zinc-400 transition-colors w-full h-full bg-zinc-950 border-b border-zinc-900">
            <Play className="h-10 w-10 fill-zinc-800 stroke-[1.5]" />
            <span className="text-[10px] text-zinc-500 mt-2 font-mono uppercase tracking-wider">{item.extension || 'mp4'}</span>
          </div>
        )}

        {/* Checkbox (Left) */}
        <div 
          className={`absolute top-2 left-2 z-10 h-5 w-5 rounded-md flex items-center justify-center border transition-all ${
            isSelected 
              ? 'bg-indigo-600 border-indigo-500 text-white scale-100 shadow' 
              : 'bg-zinc-900/80 backdrop-blur border-zinc-700 text-transparent opacity-0 group-hover:opacity-100 scale-90 hover:scale-100'
          }`}
          onClick={(e) => { e.stopPropagation(); onSelect(item.id); }}
        >
          <Check className="h-3 w-3 stroke-[3]" />
        </div>

        {/* Favorite Star Button (Right) */}
        <div 
          className={`absolute top-2 right-2 z-10 h-5 w-5 rounded-md flex items-center justify-center border transition-all ${
            isFavorite 
              ? 'bg-amber-500/20 border-amber-500 text-amber-400 scale-100 shadow' 
              : 'bg-zinc-900/80 backdrop-blur border-zinc-700 text-zinc-500 hover:text-amber-400 opacity-0 group-hover:opacity-100 scale-90 hover:scale-100'
          }`}
          onClick={(e) => { e.stopPropagation(); onFavorite(item.id); }}
          title="Toggle Favorite"
        >
          <Star className={`h-3 w-3 ${isFavorite ? 'fill-amber-400' : ''}`} />
        </div>

        {/* Video Duration / Resolution Badge */}
        <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur border border-zinc-800 text-[9px] font-medium text-zinc-300">
          {item.width && item.height ? `${item.width}×${item.height}` : 'Video'}
        </div>

        {/* Hover overlay with download */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2 items-end">
          <button 
            onClick={(e) => { e.stopPropagation(); onDownload(item); }}
            className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors shadow-lg"
            title="Download video"
          >
            <Download className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Info bar */}
      <div className="p-2 flex items-center justify-between gap-1 border-t border-zinc-800 bg-zinc-900">
        <span 
          className="text-[10px] font-medium text-zinc-300"
          style={{
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
            flex: 1
          }}
          title={item.filename}
        >
          {item.filename}
        </span>
        {item.extension && (
          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-bold border border-zinc-700 flex-shrink-0">
            {item.extension}
          </span>
        )}
      </div>
    </div>
  )
}, (prev, next) => {
  return (
    prev.isSelected === next.isSelected &&
    prev.isFavorite === next.isFavorite &&
    prev.item.id === next.item.id &&
    prev.item.url === next.item.url
  )
})

VideoCard.displayName = 'VideoCard'
export default VideoCard
