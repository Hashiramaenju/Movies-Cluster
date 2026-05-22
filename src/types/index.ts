export interface Movie {
  id: string;
  title: string;
  year: number;
  genre: string;
  description: string;
  director: string;
  cast: string[];
  rating: number;
  imageUrl: string;
}

export interface Cluster {
  id: number;
  label: string;
  movies: Movie[];
  color: string;
}