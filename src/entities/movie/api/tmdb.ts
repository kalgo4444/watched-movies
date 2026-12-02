import "server-only";
import { isAxiosError } from "axios";
import { tmdbClient } from "@/shared/api/tmdb-client";
import type { MovieDetails, SearchMoviesResponse } from "../model/types";

export async function searchMovies(
  query: string,
  page = 1,
): Promise<SearchMoviesResponse> {
  const { data } = await tmdbClient.get<SearchMoviesResponse>("/search/movie", {
    params: { query, page, include_adult: false },
  });
  return data;
}

/** Returns null when TMDB has no movie with this id. */
export async function getMovie(id: number): Promise<MovieDetails | null> {
  try {
    const { data } = await tmdbClient.get<MovieDetails>(`/movie/${id}`);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}
