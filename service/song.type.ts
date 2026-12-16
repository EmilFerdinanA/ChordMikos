export interface ISong {
  id: string;
  slug: string;
  title: string;
  artist: Artist;
  originalKey: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface Artist {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}
