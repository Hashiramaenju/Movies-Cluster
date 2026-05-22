import { useState } from 'react';
import { ChevronDown, ChevronUp, Star } from 'lucide-react';
import { Movie } from '../types';

interface ClusterCardProps {
  id: number;
  label: string;
  movies: Movie[];
  color: string;
}

export function ClusterCard({ id, label, movies, color }: ClusterCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const displayedMovies = showAll ? movies : movies.slice(0, 4);
  const hasMore = movies.length > 4;

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
      {/* Header */}
      <div
        className="p-5 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: color }}
            >
              {movies.length}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{label}</h3>
              <p className="text-sm text-gray-500">{movies.length} movies</p>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
            {expanded ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
          </button>
        </div>

        {/* Preview grid */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {movies.slice(0, 4).map((movie) => (
            <div key={movie.id} className="aspect-[2/3] rounded-lg overflow-hidden bg-gray-100">
              <img
                src={movie.imageUrl}
                alt={movie.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-gray-100 pt-4">
          <div className="space-y-4">
            {displayedMovies.map((movie) => (
              <div
                key={movie.id}
                className="flex gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <img
                  src={movie.imageUrl}
                  alt={movie.title}
                  className="w-16 h-24 rounded-lg object-cover flex-shrink-0"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">{movie.title}</h4>
                  <p className="text-sm text-gray-500">{movie.year} • {movie.genre.split(',')[0]}</p>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{movie.description}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm font-medium text-gray-700">{movie.rating.toFixed(1)}</span>
                    <span className="text-xs text-gray-400 ml-2">{movie.director}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {hasMore && !showAll && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowAll(true);
              }}
              className="w-full mt-4 py-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Show all {movies.length} movies
            </button>
          )}
        </div>
      )}
    </div>
  );
}