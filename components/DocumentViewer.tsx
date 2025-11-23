import React from 'react';
import { ZoomIn, ZoomOut, RotateCw, Maximize2 } from 'lucide-react';

interface DocumentViewerProps {
  filename: string;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ filename }) => {
  // NOTE: In a real app, this would fetch a signed URL from S3.
  // Since we are mocking, we display a placeholder or use a dummy PDF service if available,
  // or just a visual representation.
  
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-2 bg-gray-700 text-white/80 text-xs border-b border-gray-600">
        <div className="flex items-center gap-2">
          <span>Page 1 / 3</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="hover:text-white"><ZoomOut className="w-4 h-4" /></button>
          <button className="hover:text-white"><ZoomIn className="w-4 h-4" /></button>
          <button className="hover:text-white"><RotateCw className="w-4 h-4" /></button>
          <button className="hover:text-white"><Maximize2 className="w-4 h-4" /></button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-gray-800/50">
        <div className="bg-white shadow-2xl w-full max-w-[500px] min-h-[700px] relative flex flex-col items-center justify-center p-10">
            {/* Mock Content for Document */}
            <div className="absolute top-0 left-0 w-full h-2 bg-red-500 opacity-50" />
            
            <div className="w-full space-y-8 opacity-40 pointer-events-none select-none">
                <div className="flex justify-between items-start">
                    <div className="w-32 h-10 bg-gray-900 rounded"></div>
                    <div className="w-24 h-24 bg-gray-300 rounded-full"></div>
                </div>
                <div className="w-full h-px bg-gray-300"></div>
                <div className="space-y-2">
                    <div className="w-3/4 h-4 bg-gray-300 rounded"></div>
                    <div className="w-1/2 h-4 bg-gray-300 rounded"></div>
                </div>
                <div className="w-full h-64 bg-gray-100 rounded border border-gray-200"></div>
                <div className="flex justify-end">
                     <div className="w-1/3 h-12 bg-gray-900 rounded"></div>
                </div>
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
                 <div className="bg-white/90 p-6 rounded-xl shadow-lg text-center backdrop-blur-sm border border-gray-200">
                     <p className="text-gray-500 font-mono mb-2 text-xs uppercase tracking-widest">Preview Mode</p>
                     <h3 className="text-xl font-bold text-gray-900">{filename}</h3>
                     <p className="text-sm text-gray-500 mt-2">AWS S3 / CloudFront Signed URL would load here.</p>
                 </div>
            </div>
        </div>
      </div>
    </div>
  );
};