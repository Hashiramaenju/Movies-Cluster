import { ClusterCard } from './ClusterCard';
import { Cluster } from '../types';

interface ClusterGridProps {
  clusters: Cluster[];
}

const clusterColors = [
  '#6366F1', // Indigo
  '#EC4899', // Pink
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#8B5CF6', // Violet
  '#EF4444', // Red
  '#06B6D4', // Cyan
  '#84CC16', // Lime
  '#F97316', // Orange
  '#14B8A6', // Teal
];

export function ClusterGrid({ clusters }: ClusterGridProps) {
  if (clusters.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">No clusters to display</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {clusters.map((cluster, index) => (
        <ClusterCard
          key={cluster.id}
          id={cluster.id}
          label={cluster.label}
          movies={cluster.movies}
          color={clusterColors[index % clusterColors.length]}
        />
      ))}
    </div>
  );
}