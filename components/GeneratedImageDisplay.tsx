
import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { ZoomInIcon } from './icons/ZoomInIcon';

interface GeneratedImageDisplayProps {
  imageUrl: string;
  onPreview: () => void;
}

export const GeneratedImageDisplay: React.FC<GeneratedImageDisplayProps> = ({ imageUrl, onPreview }) => {

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = 'couple-product-photo.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mt-8 flex flex-col items-center animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Generated Image</h2>
      <div className="relative group w-full max-w-lg rounded-xl shadow-2xl overflow-hidden">
        <img src={imageUrl} alt="Generated couple product" className="w-full h-auto" />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center space-x-4">
            <button
                onClick={onPreview}
                className="p-3 bg-white/80 text-gray-900 rounded-full transform scale-0 group-hover:scale-100 transition-transform duration-300 hover:bg-white focus:outline-none focus:ring-2 focus:ring-white"
                aria-label="Preview Image"
            >
                <ZoomInIcon />
            </button>
            <button
                onClick={handleDownload}
                className="p-3 bg-white/80 text-gray-900 rounded-full transform scale-0 group-hover:scale-100 transition-transform duration-300 delay-100 hover:bg-white focus:outline-none focus:ring-2 focus:ring-white"
                aria-label="Download Image"
            >
                <DownloadIcon />
            </button>
        </div>
      </div>
    </div>
  );
};
