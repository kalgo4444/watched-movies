import { cn } from 'cn';
import { ClapperboardIcon } from 'lucide-react';

export function Brand({ labelClassName }: { labelClassName?: string }) {
	return (
		<span className='flex items-center gap-2 font-semibold'>
			<ClapperboardIcon className='size-5' />
			<span className={cn(labelClassName)}>Watched Movies</span>
		</span>
	);
}
