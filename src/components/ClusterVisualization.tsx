import { Cluster } from '../types';

interface ClusterVisualizationProps {
  clusters: Cluster[];
  selectedCluster: number | null;
  onSelectCluster: (id: number | null) => void;
}

const clusterColors = [
  '#6366F1',
  '#EC4899',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EF4444',
  '#06B6D4',
  '#84CC16',
];

export function ClusterVisualization({ clusters, selectedCluster, onSelectCluster }: ClusterVisualizationProps) {
  const totalMovies = clusters.reduce((sum, c) => sum + c.movies.length, 0);

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Cluster Distribution</h2>

      {/* Simple bar chart */}
      <div className="space-y-3">
        {clusters.map((cluster, index) => {
          const percentage = (cluster.movies.length / totalMovies) * 100;
          const color = clusterColors[index % clusterColors.length];
          const isSelected = selectedCluster === cluster.id;

          return (
            <button
              key={cluster.id}
              onClick={() => onSelectCluster(isSelected ? null : cluster.id)}
              className={`w-full text-left transition-all duration-200 ${
                isSelected ? 'scale-[1.02]' : 'hover:scale-[1.01]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-sm font-medium ${isSelected ? 'text-gray-900' : 'text-gray-600'}`}>
                  {cluster.label}
                </span>
                <span className="text-xs text-gray-500">
                  {cluster.movies.length} ({percentage.toFixed(0)}%)
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: color,
                    boxShadow: isSelected ? `0 0 12px ${color}40` : 'none',
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected cluster info */}
      {selectedCluster !== null && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            Click another cluster or this one to deselect
          </p>
        </div>
      )}
    </div>
  );
}