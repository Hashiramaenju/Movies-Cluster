import { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { ClusterGrid } from './components/ClusterGrid';
import { ClusterVisualization } from './components/ClusterVisualization';
import { clusterMovies, getClusterLabel } from './utils/clustering';
import { sampleMovies } from './data/movies';
import { Cluster } from './types';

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

function App() {
  const [key, setKey] = useState(0);
  const [selectedCluster, setSelectedCluster] = useState<number | null>(null);

  const clusters = useMemo(() => {
    const clusterResults = clusterMovies(sampleMovies, 5);
    return clusterResults.map((result, index) => ({
      id: result.id,
      label: getClusterLabel(result),
      movies: result.movies,
      color: clusterColors[index % clusterColors.length],
    }));
  }, [key]);

  const filteredClusters = useMemo(() => {
    if (selectedCluster === null) return clusters;
    return clusters.filter(c => c.id === selectedCluster);
  }, [clusters, selectedCluster]);

  const handleRefresh = () => {
    setKey(k => k + 1);
    setSelectedCluster(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header
        clusterCount={clusters.length}
        totalMovies={sampleMovies.length}
        onRefresh={handleRefresh}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar with visualization */}
          <div className="lg:col-span-1">
            <ClusterVisualization
              clusters={clusters}
              selectedCluster={selectedCluster}
              onSelectCluster={setSelectedCluster}
            />
          </div>

          {/* Main content */}
          <div className="lg:col-span-3">
            {selectedCluster !== null && (
              <div className="mb-4 px-4 py-3 bg-indigo-50 rounded-xl flex items-center justify-between">
                <span className="text-indigo-700 font-medium">
                  Showing cluster: {clusters.find(c => c.id === selectedCluster)?.label}
                </span>
                <button
                  onClick={() => setSelectedCluster(null)}
                  className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Show all clusters
                </button>
              </div>
            )}

            <ClusterGrid clusters={filteredClusters} />
          </div>
        </div>

        {/* Algorithm info */}
        <div className="mt-12 bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">About the Clustering Algorithm</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-medium text-gray-800 mb-2">TF-IDF Vectorization</h3>
              <p className="text-sm text-gray-600">
                Each movie is converted into a numerical vector based on term frequency-inverse document frequency of words in title, genre, description, director, and cast.
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-800 mb-2">K-Means Clustering</h3>
              <p className="text-sm text-gray-600">
                Using cosine similarity as the distance metric, movies are grouped into clusters based on the similarity of their text feature vectors.
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-800 mb-2">Smart Labels</h3>
              <p className="text-sm text-gray-600">
                Each cluster is automatically labeled based on the most common genre among its movies, providing meaningful categorization.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-8 py-6 bg-gray-900 text-gray-400 text-center text-sm">
        Movie Clustering Demo using K-Means with TF-IDF
      </footer>
    </div>
  );
}

export default App;