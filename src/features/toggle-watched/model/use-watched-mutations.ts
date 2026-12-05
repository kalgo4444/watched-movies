import { useMutation, useQueryClient } from '@tanstack/react-query';
import { watchedKeys } from '@/entities/watched/api/watched';
import type { WatchedMovie } from '@/entities/watched/model/types';
import { addWatchedFn, removeWatchedFn } from '../api/watched-actions';
import type { AddWatchedInput } from './input';
import { insertWatched, removeWatched } from './watched-list';

type ListUpdate = (list: Array<WatchedMovie>) => Array<WatchedMovie>;

/**
 * Applies a saved change to the cached watched list directly,
 * saving the round trip a refetch would cost. No cached list: nothing to update.
 */
function useUpdateWatchedList() {
	const queryClient = useQueryClient();
	return (update: ListUpdate) =>
		queryClient.setQueryData<Array<WatchedMovie>>(watchedKeys.all, list =>
			list ? update(list) : list,
		);
}

export function useAddWatched() {
	const updateList = useUpdateWatchedList();
	return useMutation({
		mutationFn: (input: AddWatchedInput) => addWatchedFn({ data: input }),
		onSuccess: result => {
			if (result.ok) {
				updateList(list => insertWatched(list, result.movie));
			}
		},
	});
}

export function useRemoveWatched() {
	const updateList = useUpdateWatchedList();
	return useMutation({
		mutationFn: (tmdbId: number) => removeWatchedFn({ data: tmdbId }),
		onSuccess: (result, tmdbId) => {
			if (result.ok) {
				updateList(list => removeWatched(list, tmdbId));
			}
		},
	});
}
