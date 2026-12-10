import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface AppleSelectOption {
  value: string;
  label: string;
}

interface AppleSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: ReadonlyArray<AppleSelectOption>;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  size?: 'default' | 'compact';
}

export function AppleSelect({
  value,
  onChange,
  options,
  placeholder = 'Selecione...',
  ariaLabel,
  className = '',
  disabled = false,
  size = 'default',
}: AppleSelectProps) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleToggle = () => {
    if (disabled) return;
    if (!open && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      setOpenUp(window.innerHeight - rect.bottom < 220 && rect.top > 220);
    }
    setOpen((prev) => !prev);
  };

  const triggerHeight = size === 'compact' ? 'min-h-[38px] px-3 py-1.5 text-sm' : 'min-h-[44px] px-3.5 py-2.5 text-sm';

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={handleToggle}
        className={`w-full ${triggerHeight} flex items-center justify-between gap-2 rounded-xl border border-black/[0.14] bg-white text-left text-[#1D1D1F] transition focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 disabled:opacity-50 cursor-pointer`}
      >
        <span className={`truncate ${selected ? 'text-[#1D1D1F] font-medium' : 'text-[#6E6E73]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          width={15}
          height={15}
          className={`shrink-0 text-[#6E6E73] transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-50 left-0 right-0 min-w-[160px] ${
            openUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } max-h-64 overflow-y-auto rounded-2xl border border-black/10 bg-white/95 backdrop-blur-xl p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.18)]`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full min-h-[36px] flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-sm transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#1D1D1F] text-white font-medium'
                    : 'text-[#1D1D1F] hover:bg-black/[0.05]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check width={14} height={14} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
