import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/utils/cn';

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  ariaLabel: string;
  className?: string;
  onValueChange: (value: number) => void;
}

export function Slider({
  value,
  min,
  max,
  step = 0.01,
  disabled = false,
  ariaLabel,
  className,
  onValueChange,
}: SliderProps) {
  return (
    <SliderPrimitive.Root
      value={[value]}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      aria-label={ariaLabel}
      onValueChange={(vals) => {
        const next = vals[0];
        if (typeof next === 'number') {
          onValueChange(next);
        }
      }}
      className={cn(
        'group relative flex h-4 w-full touch-none select-none items-center cursor-pointer disabled:opacity-40',
        className,
      )}
    >
      <SliderPrimitive.Track className="relative h-[3px] w-full grow overflow-hidden rounded-full bg-[var(--border-strong)]">
        <SliderPrimitive.Range className="absolute h-full bg-[var(--accent)]" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className="block h-2.5 w-2.5 rounded-full border border-[var(--accent)] bg-[var(--bg-surface)] shadow-xs transition-transform group-hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
    </SliderPrimitive.Root>
  );
}
