
import React from 'react';

interface ImageModalProps {
  imageUrl: string | null;
  onClose: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, onClose }) => {
  if (!imageUrl) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 md:p-10 animate-in fade-in duration-200 cursor-zoom-out"
      onClick={onClose}
    >
      <div className="relative max-w-full max-h-full flex items-center justify-center">
        <img 
          src={imageUrl} 
          className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300"
          alt="Preview"
          onClick={(e) => e.stopPropagation()} 
        />
        <button 
          onClick={onClose}
          className="absolute -top-12 right-0 md:-right-12 text-white/50 hover:text-white transition-colors p-2"
        >
          <i className="fa-solid fa-xmark text-3xl"></i>
        </button>
      </div>
    </div>
  );
};

export default ImageModal;
