import { cn } from 'cn';
import { useState } from 'react';
import type { ComponentProps } from 'react';

/** An `<img>` that fades in once loaded instead of painting in pieces. */
export function MovieImage({
	alt,
	className,
	onLoad,
	onError,
	...props
}: ComponentProps<'img'> & { alt: string }) {
	const [loaded, setLoaded] = useState(false);

	return (
		<img
			{...props}
			alt={alt}
			// Catches images that finished loading before hydration (or from cache).
			ref={img => {
				if (img?.complete) {
					setLoaded(true);
				}
			}}
			onLoad={event => {
				setLoaded(true);
				onLoad?.(event);
			}}
			onError={event => {
				setLoaded(true);
				onError?.(event);
			}}
			data-loaded={loaded || undefined}
			className={cn(
				'opacity-0 transition-opacity duration-300 ease-out data-loaded:opacity-100',
				className,
			)}
		/>
	);
}
