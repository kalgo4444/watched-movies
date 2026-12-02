import { format, parseISO } from "date-fns";

type WatchedInfoProps = { myRating: number | null; watchedAt: string };

export function WatchedInfo({ myRating, watchedAt }: WatchedInfoProps) {
  return (
    <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
      <span>My rating: {myRating ? `${myRating}/10` : "—"}</span>
      <span>Watched: {format(parseISO(watchedAt), "d MMM yyyy")}</span>
    </div>
  );
}
