'use client';

import dynamic from 'next/dynamic';

const WhiteboardEditor = dynamic(
  () => import('./WhiteboardEditor'),
  {
    ssr: false,
    loading: () => (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center animate-pulse">
            <span className="text-white text-xl font-bold">Q</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Carregando Quadro Digital...</p>
        </div>
      </div>
    ),
  }
);

export default function WhiteboardEditorLoader() {
  return <WhiteboardEditor />;
}
