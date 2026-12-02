"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Calendar } from "@/shared/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { Label } from "@/shared/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { addWatched } from "../actions";

type WatchedDialogProps = {
  tmdbId: number;
  movieTitle: string;
  redirectTo?: string;
};

const RATING_ITEMS = [
  { value: null, label: "Movie's rating" },
  ...Array.from({ length: 10 }, (_, i) => ({
    value: String(10 - i),
    label: `${10 - i} / 10`,
  })),
];

export function WatchedDialog({
  tmdbId,
  movieTitle,
  redirectTo,
}: WatchedDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [watchedAt, setWatchedAt] = useState<Date | undefined>();
  const [rating, setRating] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      // Set "today" on open, not during render (keeps prerender deterministic).
      setWatchedAt(new Date());
      setRating(null);
    }
    setOpen(nextOpen);
  }

  function handleSubmit() {
    if (!watchedAt) return;
    startTransition(async () => {
      const result = await addWatched({
        tmdbId,
        watchedAt: format(watchedAt, "yyyy-MM-dd"),
        myRating: rating ? Number(rating) : null,
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`"${movieTitle}" marked as watched`);
      setOpen(false);
      if (redirectTo) router.push(redirectTo);
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button size="sm" />}>
        Mark as watched
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mark as watched</DialogTitle>
          <DialogDescription>{movieTitle}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Watched on</Label>
            <Popover>
              <PopoverTrigger
                render={<Button variant="outline" className="justify-start" />}
              >
                <CalendarIcon />
                {watchedAt ? format(watchedAt, "d MMM yyyy") : "Pick a date"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={watchedAt}
                  onSelect={setWatchedAt}
                  disabled={{ after: new Date() }}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex flex-col gap-2">
            <Label>My rating</Label>
            <Select
              items={RATING_ITEMS}
              value={rating}
              onValueChange={setRating}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RATING_ITEMS.map((item) => (
                  <SelectItem key={item.label} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isPending || !watchedAt}>
            {isPending ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
