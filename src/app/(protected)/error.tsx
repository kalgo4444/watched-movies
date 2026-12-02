"use client";

import { useEffect } from "react";
import { Button } from "@/shared/ui/button";

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="text-muted-foreground">Please try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
