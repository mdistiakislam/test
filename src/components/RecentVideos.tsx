import React, { useState } from 'react';
import { Play, Video, ExternalLink, X } from 'lucide-react';
import { VideoItem } from '../types';

interface RecentVideosProps {
  videos: VideoItem[];
}

export const RecentVideos: React.FC<RecentVideosProps> = ({ videos }) => {
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  return (
    <div className="w-full bg-white border border-gray-300 rounded shadow-xs p-4 mb-6">
      <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-gray-200">
        <Video className="w-5 h-5 text-red-600" />
        <h3 className="text-base md:text-lg font-bold text-gray-800 font-serif">
          Recent Video (সাম্প্রতিক ভিডিও)
        </h3>
      </div>

      {/* 2x2 Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {videos.map((vid) => (
          <div
            key={vid.id}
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
                <span className="text-emerald-700 font-medium">ভিডিও দেখুন ►</span>
              </p>
            </div>
          </div>
        ))}
      </div>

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
