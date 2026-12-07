import React, { useState, useEffect, useCallback } from 'react';
import { Play, Video, ExternalLink, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { VideoItem } from '../types';

interface RecentVideosProps {
  videos: VideoItem[];
}

// Responsive visible count: 1 video per view on mobile, 2 on desktop.
function useVisibleCount(): number {
  const getCount = () => {
    if (typeof window === 'undefined') return 2;
    return window.innerWidth < 640 ? 1 : 2;
  };
  const [visible, setVisible] = useState<number>(getCount);
  useEffect(() => {
    const onResize = () => setVisible(getCount());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return visible;
}

export const RecentVideos: React.FC<RecentVideosProps> = ({ videos }) => {
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const visible = useVisibleCount();
  const maxIndex = Math.max(0, videos.length - visible);

  // Clamp the index when the video list or the visible count changes.
  useEffect(() => {
    setIndex(prev => Math.min(prev, maxIndex));
  }, [maxIndex]);
  useEffect(() => {
    setIndex(0);
  }, [videos]);

  // Auto-advance every 5 seconds (wraps back to the start), paused on hover.
  useEffect(() => {
    if (videos.length <= visible || isPaused) return;
    const interval = setInterval(() => {
      setIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [videos.length, visible, maxIndex, isPaused]);

  const prev = useCallback(() => {
    setIndex(prevIndex => Math.max(0, prevIndex - 1));
  }, []);
  const next = useCallback(() => {
    setIndex(prevIndex => Math.min(maxIndex, prevIndex + 1));
  }, [maxIndex]);

  // Each slide slot is exactly 100/visible % wide, so translating by
  // index * (100/visible)% moves exactly one video per step.
  const slotWidth = `${100 / visible}%`;
  const step = 100 / visible;

  return (
    <div
      className="w-full bg-white border border-gray-300 rounded shadow-xs p-4 mb-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Video className="w-5 h-5 text-red-600" />
          <h3 className="text-base md:text-lg font-bold text-gray-800 font-serif">
            Recent Video (সাম্প্রতিক ভিডিও)
          </h3>
        </div>

        {/* Prev / Next controls — always visible, including on mobile */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prev}
            disabled={index === 0}
            aria-label="Previous videos"
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-gray-700" />
          </button>
          <button
            type="button"
            onClick={next}
            disabled={index >= maxIndex}
            aria-label="Next videos"
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 text-gray-700" />
          </button>
        </div>
      </div>

      {videos.length === 0 ? (
        <div className="p-6 text-center text-xs text-gray-500">
          কোনো ভিডিও যোগ করা হয়নি — অ্যাডমিন প্যানেল থেকে যোগ করুন
        </div>
      ) : (
        <>
          {/* Horizontal video slider */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${index * step}%)` }}
            >
              {videos.map((vid) => (
                <div key={vid.id} className="shrink-0 px-2" style={{ width: slotWidth }}>
                  <div
                    className="group relative rounded border border-gray-200 overflow-hidden bg-black shadow-xs hover:shadow-md transition-all cursor-pointer"
                    onClick={() => setSelectedVideo(vid)}
                  >
                    {/* Thumbnail Preview with YouTube Red Play Button */}
                    <div className="relative aspect-video w-full overflow-hidden bg-gray-900 flex items-center justify-center">
                      <img
                        src={vid.thumbnailUrl || "https://images.unsplash.com/photo-1516253593875-bd7ba052fbc5?auto=format&fit=crop&w=600&q=80"}
                        alt={vid.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-300"
                      />

                      {/* Red YouTube Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-red-700 transition-all">
                          <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                        </div>
                      </div>

                      {/* Channel badge overlay */}
                      <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-xs">
                        {vid.channel}
                      </div>

                      {/* YouTube Branding bottom strip */}
                      <div className="absolute bottom-2 left-2 flex items-center space-x-1.5 text-white/90 text-[10px] bg-black/60 px-2 py-0.5 rounded">
                        <span className="font-semibold">Watch on YouTube</span>
                      </div>
                    </div>

                    {/* Video Title Bar */}
                    <div className="p-2.5 bg-white border-t border-gray-100">
                      <h5 className="text-xs font-semibold text-gray-900 line-clamp-1 group-hover:text-red-700 transition-colors">
                        {vid.title}
                      </h5>
                      <p className="text-[10px] text-gray-500 mt-0.5 flex items-center justify-between">
                        <span>{vid.channel}</span>
                        <span className="text-[var(--theme-primary)] font-medium">ভিডিও দেখুন ►</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dot indicators */}
          {maxIndex > 0 && (
            <div className="flex items-center justify-center gap-1.5 pt-3">
              {Array.from({ length: maxIndex + 1 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`ভিডিও স্লাইড ${i + 1} এ যান`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === index ? 'w-5 bg-red-600' : 'w-2 bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Video Modal Player */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-300">
            <div className="flex items-center justify-between p-3 border-b bg-gray-50">
              <h4 className="text-sm font-bold text-gray-800 line-clamp-1">
                {selectedVideo.title}
              </h4>
              <button
                onClick={() => setSelectedVideo(null)}
                className="p-1 rounded-full hover:bg-gray-200 text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${selectedVideo.youtubeId}?autoplay=1`}
                title={selectedVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <div className="p-3 bg-white flex items-center justify-between text-xs text-gray-600">
              <div>
                <span className="font-semibold text-gray-800">{selectedVideo.channel}</span>
                <span className="mx-2">•</span>
                <span>ক্যাটাগরি: {selectedVideo.category}</span>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${selectedVideo.youtubeId}`}
                target="_blank"
                rel="noreferrer"
                className="text-red-600 hover:text-red-800 font-semibold flex items-center gap-1"
              >
                <span>ইউটিউবে খুলুন</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
