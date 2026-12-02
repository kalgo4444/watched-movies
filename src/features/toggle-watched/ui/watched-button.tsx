"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { removeWatched } from "../actions";
import { WatchedDialog } from "./watched-dialog";

type WatchedButtonProps = {
  tmdbId: number;
  movieTitle: string;
  isWatched: boolean;
  /** Where to navigate after adding. */
  redirectTo?: string;
};

export function WatchedButton({
  tmdbId,
  movieTitle,
  isWatched,
  redirectTo,
}: WatchedButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleRemove() {
    startTransition(async () => {
      const result = await removeWatched(tmdbId);
      if (result.ok) toast.success(`"${movieTitle}" removed`);
      else toast.error(result.error);
    });
  }

  if (!isWatched) {
    return (
      <WatchedDialog
        tmdbId={tmdbId}
        movieTitle={movieTitle}
        redirectTo={redirectTo}
      />
    );
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleRemove}
      disabled={isPending}
    >
      {isPending ? "Removing…" : "✓ Watched · Remove"}
    </Button>
  );
}
