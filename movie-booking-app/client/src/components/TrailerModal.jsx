import { useEffect } from 'react';

const TrailerModal = ({ isOpen, onClose, trailerUrl, movieTitle }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Convert standard YouTube watch/share link to embed URL
  const getEmbedUrl = (url) => {
    if (!url) return 'https://www.youtube.com/embed/YoHD9XEInc0?autoplay=1';
    let videoId = '';
    if (url.includes('embed/')) {
      const parts = url.split('embed/');
      videoId = parts[1]?.split('?')[0];
    } else if (url.includes('v=')) {
      videoId = new URLSearchParams(url.split('?')[1]).get('v');
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    }
    return videoId 
      ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` 
      : `${url}?autoplay=1`;
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-opacity duration-300 animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-[#181820] rounded-2xl overflow-hidden shadow-2xl border border-gray-700 transform transition-transform duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-[#121218]">
          <div className="flex items-center gap-3">
            <span className="text-primary font-bold text-lg">▶</span>
            <h3 className="text-lg font-bold text-white truncate">
              {movieTitle ? `${movieTitle} — Official Trailer` : 'Movie Trailer'}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white p-2 rounded-full hover:bg-gray-800 transition-colors"
            title="Close Trailer (Esc)"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Video Player */}
        <div className="relative pt-[56.25%] w-full bg-black">
          <iframe 
            src={getEmbedUrl(trailerUrl)} 
            title={`${movieTitle || 'Movie'} Trailer`}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default TrailerModal;
