const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
export const POSTER_PLACEHOLDER = "/poster-placeholder.svg";

type ImageSize = "w185" | "w342" | "w500" | "w780" | "w1280" | "original";

export function tmdbImageUrl(
  path: string | null,
  size: ImageSize,
): string | null {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}

export function posterUrl(path: string | null, size: ImageSize = "w342") {
  return tmdbImageUrl(path, size) ?? POSTER_PLACEHOLDER;
}

export function releaseYear(date: string | null): string | null {
  return date ? date.slice(0, 4) : null;
}
