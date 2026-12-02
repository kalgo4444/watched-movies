import Link from "next/link";
import { MovieCard } from "@/entities/movie/ui/movie-card";
import { getWatchedList } from "@/entities/watched/api/watched";
import { WatchedInfo } from "@/entities/watched/ui/watched-info";
import { buttonVariants } from "@/shared/ui/button";
import { MovieGrid } from "@/widgets/movie-grid/movie-grid";

export async function MoviesListPage() {
  const movies = await getWatchedList();

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">
        My movies{" "}
        <span className="text-muted-foreground">({movies.length})</span>
      </h1>
      {movies.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
          <p className="text-muted-foreground">
            You haven&apos;t marked any movies as watched yet.
          </p>
          <Link href="/search" className={buttonVariants()}>
            Find a movie
          </Link>
        </div>
      ) : (
        <MovieGrid>
          {movies.map((movie) => (
            <li key={movie.id}>
              <MovieCard
                tmdbId={movie.tmdb_id}
                title={movie.title}
                posterPath={movie.poster_path}
                releaseDate={movie.release_date}
                voteAverage={movie.vote_average}
                details={
                  <WatchedInfo
                    myRating={movie.my_rating}
                    watchedAt={movie.watched_at}
                  />
                }
              />
            </li>
          ))}
        </MovieGrid>
      )}
    </section>
  );
}
