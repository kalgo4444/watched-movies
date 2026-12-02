"use server";

import { revalidatePath } from "next/cache";
import { getMovie } from "@/entities/movie/api/tmdb";
import { createClient } from "@/shared/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

type AddWatchedInput = {
  tmdbId: number;
  /** "YYYY-MM-DD" */
  watchedAt: string;
  myRating: number | null;
};

const UNIQUE_VIOLATION = "23505";
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidTmdbId(id: number) {
  return Number.isInteger(id) && id > 0;
}

function validate(input: AddWatchedInput): string | null {
  if (!isValidTmdbId(input.tmdbId)) return "Invalid movie id";
  if (!DATE_PATTERN.test(input.watchedAt)) return "Invalid date";
  const { myRating } = input;
  if (
    myRating !== null &&
    !(Number.isInteger(myRating) && myRating >= 1 && myRating <= 10)
  ) {
    return "Rating must be between 1 and 10";
  }
  return null;
}

/** TMDB average as a 1-10 integer; null when the movie has no votes. */
function toDefaultRating(voteAverage: number): number | null {
  return Math.round(voteAverage) || null;
}

function revalidateMovies() {
  // "layout" also covers /movies/[id].
  revalidatePath("/movies", "layout");
}

export async function addWatched(
  input: AddWatchedInput,
): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { ok: false, error: validationError };

  const movie = await getMovie(input.tmdbId);
  if (!movie) return { ok: false, error: "Movie not found" };

  const supabase = await createClient();
  const { error } = await supabase.from("watched_movies").insert({
    tmdb_id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date || null,
    vote_average: movie.vote_average,
    my_rating: input.myRating ?? toDefaultRating(movie.vote_average),
    watched_at: input.watchedAt,
  });
  if (error) {
    const message =
      error.code === UNIQUE_VIOLATION
        ? "Already in your watched list"
        : error.message;
    return { ok: false, error: message };
  }

  revalidateMovies();
  return { ok: true };
}

export async function removeWatched(tmdbId: number): Promise<ActionResult> {
  if (!isValidTmdbId(tmdbId)) return { ok: false, error: "Invalid movie id" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("watched_movies")
    .delete()
    .eq("tmdb_id", tmdbId);
  if (error) return { ok: false, error: error.message };

  revalidateMovies();
  return { ok: true };
}
