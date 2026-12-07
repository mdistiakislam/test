import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Image as ImageIcon, 
  Video, 
  Play, 
  X, 
  Filter, 
  Calendar, 
  Maximize2 
} from 'lucide-react';
import { GalleryPhoto, VideoItem } from '../types';

interface GalleryPortalProps {
  photos: GalleryPhoto[];
  videos: VideoItem[];
  onBack: () => void;
}

export const GalleryPortal: React.FC<GalleryPortalProps> = ({ photos, videos, onBack }) => {
  const [activeTab, setActiveTab] = useState<'photos' | 'videos'>('photos');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const categories = ['all', ...Array.from(new Set(photos.map(p => p.category)))];

  const filteredPhotos = selectedCategory === 'all'
    ? photos
    : photos.filter(p => p.category === selectedCategory);

  return (
    <div className="w-full bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden mb-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex items-center justify-between text-xs">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-1 text-[var(--theme-primary)] hover:text-[var(--theme-dark)] font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>মূল পাতায় ফিরে যান</span>
        </button>

        <span className="text-gray-500 font-medium">
          রাজশাহী কোর্ট কলেজ মিডিয়া ও গ্যালারি পোর্টাল
        </span>
      </div>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-[var(--theme-dark)] to-[var(--theme-dark)] text-white p-6 sm:p-8">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center border border-[var(--theme-accent)]">
            <ImageIcon className="w-6 h-6 text-[var(--theme-accent)]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif">ছবি ও ভিডিও গ্যালারি</h1>
            <p className="text-xs sm:text-sm text-white/70">
              রাজশাহী কোর্ট কলেজের ক্যাম্পাস, ল্যাব, লাইব্রেরি ও নানা স্মরণীয় মুহূর্ত
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex gap-2 mt-6">
          <button
            onClick={() => setActiveTab('photos')}
            className={`px-4 py-2 rounded-md font-bold text-xs transition-colors flex items-center gap-1.5 ${
              activeTab === 'photos'
                ? 'bg-[var(--theme-accent)] text-[var(--theme-dark)] shadow-sm'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>ছবি গ্যালারি ({photos.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`px-4 py-2 rounded-md font-bold text-xs transition-colors flex items-center gap-1.5 ${
              activeTab === 'videos'
                ? 'bg-[var(--theme-accent)] text-[var(--theme-dark)] shadow-sm'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>ভিডিও গ্যালারি ({videos.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Photos */}
      {activeTab === 'photos' && (
        <div className="p-4 sm:p-6 space-y-5">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            {categories.map((cat, i) => (
              <button
                key={i}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full font-medium transition-colors shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[var(--theme-primary)] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? 'সকল ছবি' : cat}
              </button>
            ))}
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setActivePhoto(photo)}
                className="group relative rounded-lg overflow-hidden border border-gray-200 bg-gray-100 cursor-pointer shadow-2xs hover:shadow-md transition-all"
              >
                <div className="aspect-4/3 w-full overflow-hidden">
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 text-white">
                  <span className="text-[10px] bg-[var(--theme-primary)] px-2 py-0.5 rounded w-max mb-1">
                    {photo.category}
                  </span>
                  <p className="text-xs font-semibold leading-tight line-clamp-2">{photo.title}</p>
                </div>
                <div className="p-2.5 bg-white border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-600">
                  <span className="truncate font-medium text-gray-800">{photo.title}</span>
                  <Maximize2 className="w-3.5 h-3.5 text-gray-400 group-hover:text-[var(--theme-primary)] shrink-0 ml-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Videos */}
      {activeTab === 'videos' && (
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {videos.map((vid) => (
              <div
                key={vid.id}
                onClick={() => setActiveVideo(vid)}
                className="group rounded-lg overflow-hidden border border-gray-200 bg-black cursor-pointer shadow-xs hover:shadow-md transition-all"
              >
                <div className="relative aspect-video w-full bg-gray-900 flex items-center justify-center">
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-300"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-red-700 transition-all">
                      <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-white">
                  <h4 className="text-xs font-bold text-gray-900 line-clamp-1">{vid.title}</h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">{vid.channel} • {vid.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox for Photo */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="max-w-3xl w-full bg-white rounded-lg overflow-hidden shadow-2xl border border-gray-700">
            <div className="p-3 bg-gray-900 text-white flex items-center justify-between text-xs">
              <span className="font-bold">{activePhoto.title}</span>
              <button onClick={() => setActivePhoto(null)} className="p-1 hover:bg-white/20 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-hidden bg-black flex items-center justify-center">
              <img src={activePhoto.imageUrl} alt={activePhoto.title} className="max-h-[75vh] w-auto object-contain" />
            </div>
            <div className="p-3 bg-gray-50 border-t flex items-center justify-between text-xs text-gray-600">
              <span>ক্যাটাগরি: {activePhoto.category}</span>
              <span>তারিখ: {activePhoto.date}</span>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="max-w-2xl w-full bg-white rounded-lg overflow-hidden shadow-2xl">
            <div className="p-3 bg-gray-900 text-white flex items-center justify-between text-xs">
              <span className="font-bold">{activeVideo.title}</span>
              <button onClick={() => setActiveVideo(null)} className="p-1 hover:bg-white/20 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
