import React from 'react';
import { MapPin, Navigation, Star, ExternalLink } from 'lucide-react';
import { SiteSettings } from '../types';

interface LocationMapProps {
  settings: SiteSettings;
}

export const LocationMap: React.FC<LocationMapProps> = ({ settings }) => {
  const mapAddress = "Rajshahi Court College, Rajshahi Bypass, Rajshahi, Bangladesh";
  const googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=Rajshahi+Court+College+Rajshahi+Bangladesh";

  return (
    <div className="w-full bg-white border border-gray-300 rounded shadow-xs p-4 mb-6">
      <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-gray-200">
        <MapPin className="w-5 h-5 text-red-600" />
        <h3 className="text-base md:text-lg font-bold text-gray-800 font-serif">
          Our Location (আমাদের অবস্থান)
        </h3>
      </div>

      <div className="relative w-full rounded border border-gray-300 overflow-hidden bg-gray-100 shadow-inner">
        {/* Floating Google Place Info Card (Matching Screenshot exactly) */}
        <div className="absolute top-3 left-3 z-10 bg-white/95 backdrop-blur-xs p-3 rounded-lg shadow-md border border-gray-200 max-w-xs">
          <h4 className="text-sm font-bold text-gray-900 leading-tight">
            Rajshahi Court College
          </h4>
          <p className="text-[11px] text-gray-600 mt-0.5">
            {settings.locationEn || "9HJ9+MCP, Rajshahi Bypass, Rajshahi, Bangladesh"}
          </p>
          <div className="flex items-center space-x-1.5 mt-1.5 text-xs">
            <span className="font-bold text-gray-800">4.3</span>
            <div className="flex text-[var(--theme-accent)]">
              {[...Array(4)].map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-[var(--theme-accent)]" />
              ))}
              <Star className="w-3 h-3 fill-[var(--theme-accent)]" />
            </div>
            <span className="text-[10px] text-gray-500">(243)</span>
          </div>

          <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-semibold transition-colors shadow-2xs"
            >
              <Navigation className="w-3 h-3" />
              <span>Open in Maps</span>
            </a>
            <span className="text-[10px] text-[var(--theme-primary)] font-medium">ক্যাম্পাস অবস্থান</span>
          </div>
        </div>

        {/* Embedded Map iFrame */}
        <div className="w-full h-72 sm:h-80">
          <iframe
            title="Rajshahi Court College Location Map"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=Rajshahi%20Court%20College,%20Rajshahi,%20Bangladesh&t=&z=14&ie=UTF8&iwloc=&output=embed`}
          ></iframe>
        </div>
      </div>

      <div className="mt-2 text-right">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1 font-medium"
        >
          <span>গুগল ম্যাপে বড় করে দেখুন ও দিকনির্দেশনা পান</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
