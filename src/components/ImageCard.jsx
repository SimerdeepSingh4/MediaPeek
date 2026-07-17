import React from 'react'
import { Download, Check, Star } from 'lucide-react'

const ImageCard = React.memo(({ item, isSelected, isFavorite, onSelect, onFavorite, onDownload, onPreview }) => {
  return (
    <div 
      className={`group relative bg-zinc-900 border ${
        isSelected ? 'border-indigo-500 shadow-md shadow-indigo-500/10' : 'border-zinc-800'
      } rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:border-zinc-700`}
      onClick={() => onPreview(item)}
    >
      {/* Aspect Ratio container */}
      <div className="relative aspect-square w-full bg-zinc-950 flex items-center justify-center overflow-hidden">
        <img 
          src={item.url} 
          alt={item.filename}
          loading="lazy"
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%233f3f46" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
          }}
        />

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

        {/* Hover overlay with download */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] text-zinc-300 font-mono truncate max-w-[65%]">
              {item.width && item.height ? `${item.width}×${item.height}` : 'Image'}
            </span>
            <button 
              onClick={(e) => { e.stopPropagation(); onDownload(item); }}
              className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors shadow-lg"
              title="Download image"
            >
              <Download className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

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

ImageCard.displayName = 'ImageCard'
export default ImageCard
