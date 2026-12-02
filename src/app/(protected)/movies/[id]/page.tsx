import { MovieDetailsPage } from "@/views/movie-details/movie-details-page";

export default function Page({ params }: PageProps<"/movies/[id]">) {
  return <MovieDetailsPage params={params} />;
}
