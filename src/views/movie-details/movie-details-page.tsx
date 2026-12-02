import { StarIcon } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getMovie } from "@/entities/movie/api/tmdb";
import {
  posterUrl,
  releaseYear,
  tmdbImageUrl,
} from "@/entities/movie/lib/image-url";
import { getWatchedByTmdbId } from "@/entities/watched/api/watched";
import { WatchedInfo } from "@/entities/watched/ui/watched-info";
import { WatchedButton } from "@/features/toggle-watched/ui/watched-button";
import { Badge } from "@/shared/ui/badge";

function formatRuntime(minutes: number | null): string | null {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export async function MovieDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [movie, watched] = await Promise.all([
    getMovie(id),
    getWatchedByTmdbId(id),
  ]);
  if (!movie) notFound();

  const backdrop = tmdbImageUrl(movie.backdrop_path, "w1280");
  const meta = [releaseYear(movie.release_date), formatRuntime(movie.runtime)]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="flex flex-col gap-6">
      {backdrop && (
        <div className="relative aspect-21/9 overflow-hidden rounded-xl bg-muted">
          <Image
            src={backdrop}
            alt=""
            fill
            priority
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="relative aspect-2/3 w-40 shrink-0 overflow-hidden rounded-xl bg-muted sm:w-56">
          <Image
            src={posterUrl(movie.poster_path, "w500")}
            alt={movie.title}
            fill
            sizes="224px"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-semibold">{movie.title}</h1>
            {meta && <p className="text-muted-foreground">{meta}</p>}
          </div>
          {movie.genres.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <Badge key={genre.id} variant="secondary">
                  {genre.name}
                </Badge>
              ))}
            </div>
          )}
          <p className="flex items-center gap-1 text-sm">
            <StarIcon className="size-4" />
            TMDB rating:{" "}
            {movie.vote_average ? movie.vote_average.toFixed(1) : "—"}
          </p>
          {watched && (
            <WatchedInfo
              myRating={watched.my_rating}
              watchedAt={watched.watched_at}
            />
          )}
          {movie.overview && <p className="max-w-prose">{movie.overview}</p>}
          <div>
            <WatchedButton
              tmdbId={movie.id}
              movieTitle={movie.title}
              isWatched={watched !== null}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
