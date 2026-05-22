import { Layers, RefreshCw } from 'lucide-react';

interface HeaderProps {
  clusterCount: number;
  totalMovies: number;
  onRefresh: () => void;
}

export function Header({ clusterCount, totalMovies, onRefresh }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Layers className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Movie Clusters</h1>
              <p className="text-indigo-100 text-sm mt-1">
                Grouping movies by text similarity using K-Means clustering
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex gap-6 text-sm">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                <span className="text-indigo-200">Movies:</span>
                <span className="ml-2 font-semibold">{totalMovies}</span>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                <span className="text-indigo-200">Clusters:</span>
                <span className="ml-2 font-semibold">{clusterCount}</span>
              </div>
            </div>
            <button
              onClick={onRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-all duration-200 backdrop-blur-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Recluster</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}