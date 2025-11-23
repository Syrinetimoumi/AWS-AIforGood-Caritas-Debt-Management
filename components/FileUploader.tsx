import React, { useState, useRef } from 'react';
import { CloudUpload, FileText } from 'lucide-react';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const fileList = Array.from(e.dataTransfer.files);
      onFilesSelected(fileList);
    }
  };

  const handleManualSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const fileList = Array.from(e.target.files);
        onFilesSelected(fileList);
    }
  };

  return (
    <div 
      className={`border-2 border-dashed rounded-xl p-10 text-center transition-all duration-200 cursor-pointer group
        ${isDragging ? 'border-red-500 bg-red-50 shadow-inner' : 'border-gray-300 bg-white hover:border-red-300 hover:bg-red-50/30 hover:shadow-sm'}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        multiple 
        accept=".pdf,image/*"
        onChange={handleManualSelect}
      />
      
      <div className="flex flex-col items-center justify-center gap-3">
        <div className={`p-4 rounded-full shadow-sm transition-colors ${isDragging ? 'bg-red-100 text-red-600' : 'bg-gray-50 text-gray-400 group-hover:text-red-500 group-hover:bg-white'}`}>
          <CloudUpload className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-base font-medium text-gray-900">Drop documents here to scan</h3>
          <p className="text-sm text-gray-500 mt-1">PDF, Images (max 25MB)</p>
        </div>
      </div>
    </div>
  );
};