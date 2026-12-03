import { Button } from '@/shared/ui/button';

const RATINGS = Array.from({ length: 10 }, (_, i) => i + 1);

type RatingPickerProps = {
	value: number | null;
	onChange: (value: number | null) => void;
};

/** Pressing the selected rating again clears it. */
export function RatingPicker({ value, onChange }: RatingPickerProps) {
	return (
		<fieldset>
			<legend className='mb-2 text-sm font-medium'>My rating</legend>
			<div className='grid grid-cols-5 gap-1 sm:grid-cols-10'>
				{RATINGS.map(rating => (
					<Button
						key={rating}
						variant={value === rating ? 'default' : 'outline'}
						aria-pressed={value === rating}
						className='px-0 max-sm:h-10'
						onClick={() => onChange(value === rating ? null : rating)}
					>
						{rating}
					</Button>
				))}
			</div>
		</fieldset>
	);
}
