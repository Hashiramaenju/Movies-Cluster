import { Movie } from '../types';

export interface ClusterResult {
  id: number;
  movies: Movie[];
  centroid: number[];
}

// Simple tokenizer
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);
}

// Calculate TF-IDF vector for a document
function calculateTfIdf(documents: string[]): number[][] {
  const tokenizedDocs = documents.map(tokenize);
  const vocabulary = [...new Set(tokenizedDocs.flat())];
  const vocabIndex = new Map(vocabulary.map((word, i) => [word, i]));

  // Calculate IDF
  const idfValues: number[] = new Array(vocabulary.length).fill(0);
  tokenizedDocs.forEach(doc => {
    const uniqueWords = new Set(doc);
    uniqueWords.forEach(word => {
      const idx = vocabIndex.get(word);
      if (idx !== undefined) idfValues[idx]++;
    });
  });
  const idf = idfValues.map(df => Math.log(documents.length / (df + 1)));

  // Calculate TF-IDF vectors
  const vectors: number[][] = tokenizedDocs.map(doc => {
    const tf = new Array(vocabulary.length).fill(0);
    const wordCount = new Map<string, number>();

    doc.forEach(word => {
      wordCount.set(word, (wordCount.get(word) || 0) + 1);
    });

    wordCount.forEach((count, word) => {
      const idx = vocabIndex.get(word);
      if (idx !== undefined) {
        tf[idx] = (count / doc.length) * idf[idx];
      }
    });

    return tf;
  });

  return vectors;
}

// Cosine similarity
function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// K-means clustering
function kMeans(
  vectors: number[][],
  k: number,
  maxIterations: number = 100
): number[] {
  if (vectors.length <= k) {
    return vectors.map((_, i) => i);
  }

  // Initialize centroids using k-means++
  const centroids: number[][] = [];
  centroids.push(vectors[Math.floor(Math.random() * vectors.length)]);

  while (centroids.length < k) {
    const distances: number[] = vectors.map(v => {
      let minDist = Infinity;
      centroids.forEach(c => {
        const dist = 1 - cosineSimilarity(v, c);
        if (dist < minDist) minDist = dist;
      });
      return minDist;
    });

    const totalDist = distances.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalDist;

    for (let i = 0; i < distances.length; i++) {
      random -= distances[i];
      if (random <= 0) {
        centroids.push(vectors[i]);
        break;
      }
    }
  }

  let assignments: number[] = new Array(vectors.length).fill(0);

  for (let iter = 0; iter < maxIterations; iter++) {
    // Assign points to clusters
    const newAssignments = vectors.map(v => {
      let maxSim = -1;
      let cluster = 0;

      centroids.forEach((c, i) => {
        const sim = cosineSimilarity(v, c);
        if (sim > maxSim) {
          maxSim = sim;
          cluster = i;
        }
      });

      return cluster;
    });

    // Check for convergence
    if (newAssignments.every((a, i) => a === assignments[i])) {
      break;
    }
    assignments = newAssignments;

    // Update centroids
    for (let i = 0; i < k; i++) {
      const clusterPoints = vectors.filter((_, j) => assignments[j] === i);
      if (clusterPoints.length > 0) {
        centroids[i] = clusterPoints[0].map((_, dim) =>
          clusterPoints.reduce((sum, p) => sum + p[dim], 0) / clusterPoints.length
        );
      }
    }
  }

  return assignments;
}

export function clusterMovies(movies: Movie[], numClusters: number = 5): ClusterResult[] {
  if (movies.length === 0) return [];

  // Create combined text for each movie
  const texts = movies.map(m =>
    `${m.title} ${m.genre} ${m.description} ${m.director} ${m.cast.join(' ')}`
  );

  // Calculate TF-IDF vectors
  const vectors = calculateTfIdf(texts);

  // Perform clustering
  const assignments = kMeans(vectors, numClusters);

  // Group movies by cluster
  const clusters: Map<number, Movie[]> = new Map();
  movies.forEach((movie, i) => {
    const clusterId = assignments[i];
    if (!clusters.has(clusterId)) {
      clusters.set(clusterId, []);
    }
    clusters.get(clusterId)!.push(movie);
  });

  // Create cluster results
  const results: ClusterResult[] = [];
  clusters.forEach((clusterMovies, clusterId) => {
    results.push({
      id: clusterId,
      movies: clusterMovies,
      centroid: vectors.filter((_, i) => assignments[i] === clusterId)
        .reduce((acc, v) => v.map((val, i) => acc[i] + val), new Array(vectors[0]?.length || 0).fill(0))
        .map(val => val / clusterMovies.length)
    });
  });

  // Sort by size and return
  return results.sort((a, b) => b.movies.length - a.movies.length);
}

export function getClusterLabel(cluster: ClusterResult): string {
  // Count directors
  const directorCount = new Map<string, number>();
  cluster.movies.forEach(m => {
    directorCount.set(m.director, (directorCount.get(m.director) || 0) + 1);
  });

  // If 2+ movies share the same director, label by director
  const topDirector = [...directorCount.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topDirector && topDirector[1] >= 2) {
    return `${topDirector[0]} Films`;
  }

  // Analyze keywords in descriptions for theme detection
  const themeKeywords: Record<string, string[]> = {
    'Space/Sci-Fi': ['space', 'galaxy', 'planet', 'alien', 'universe', 'future', 'robot', 'technology', 'interstellar', 'dystopian'],
    'Action/Adventure': ['action', 'adventure', 'quest', 'mission', 'warrior', 'hero', 'battle', 'fight', 'explosion'],
    'Horror/Thriller': ['horror', 'terror', 'evil', 'monster', 'killer', 'dark', 'scary', 'murder', 'danger'],
    'Crime/Mystery': ['crime', 'detective', 'investigation', 'murder', 'mystery', 'heist', 'criminal', 'police'],
    'Romance': ['love', 'romance', 'relationship', 'heart', 'romantic'],
    'Family/Animation': ['animated', 'animation', 'cartoon', 'toy', 'kids', 'children', 'family']
  };

  // Count theme occurrences
  const themeCount: Record<string, number> = {};
  cluster.movies.forEach(m => {
    const text = `${m.description} ${m.title}`.toLowerCase();
    Object.entries(themeKeywords).forEach(([theme, keywords]) => {
      const matches = keywords.filter(kw => text.includes(kw)).length;
      if (matches > 0) {
        themeCount[theme] = (themeCount[theme] || 0) + matches;
      }
    });
  });

  // Check for dominant theme
  const sortedThemes = [...Object.entries(themeCount)].sort((a, b) => b[1] - a[1]);
  if (sortedThemes.length > 0 && sortedThemes[0][1] >= 3) {
    return sortedThemes[0][0];
  }

  // Fall back to genre analysis
  const allGenres = cluster.movies.flatMap(m => m.genre.split(', '));
  const genreCount = new Map<string, number>();

  allGenres.forEach(genre => {
    genreCount.set(genre, (genreCount.get(genre) || 0) + 1);
  });

  const sortedGenres = [...genreCount.entries()].sort((a, b) => b[1] - a[1]);

  if (sortedGenres.length > 0) {
    // Combine top 2 genres for better label
    if (sortedGenres.length >= 2 && sortedGenres[0][1] === sortedGenres[1][1]) {
      return `${sortedGenres[0][0]} / ${sortedGenres[1][0]}`;
    }
    return `${sortedGenres[0][0]} Movies`;
  }

  return `Cluster ${cluster.id + 1}`;
}