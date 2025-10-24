
import React, { useState, useCallback } from 'react';
import { fileToImageFile } from '../utils/fileUtils';
import { ImageFile } from '../types';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
  label: string;
  onImageUpload: (imageFile: ImageFile | null) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ label, onImageUpload }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const imageFile = await fileToImageFile(file);
        setImagePreview(imageFile.previewUrl);
        setFileName(file.name);
        onImageUpload(imageFile);
      } catch (error) {
        console.error("Error processing file:", error);
        setImagePreview(null);
        setFileName('');
        onImageUpload(null);
      }
    }
  }, [onImageUpload]);

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <h3 className="text-xl font-semibold mb-3 text-gray-700">{label}</h3>
      <label
        htmlFor={`dropzone-file-${label.replace(/\s+/g, '-')}`}
        className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        {imagePreview ? (
          <div className="relative w-full h-full">
             <img src={imagePreview} alt="Preview" className="object-contain w-full h-full rounded-lg" />
             <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs text-center p-1 truncate">{fileName}</div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <UploadIcon />
            <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-gray-500">PNG, JPG, or WEBP</p>
          </div>
        )}
        <input 
            id={`dropzone-file-${label.replace(/\s+/g, '-')}`} 
            type="file" 
            className="hidden" 
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileChange} 
        />
      </label>
    </div>
  );
};
