import { SearchPage } from "@/views/search/search-page";

export default function Page({ searchParams }: PageProps<"/search">) {
  return <SearchPage searchParams={searchParams} />;
}
