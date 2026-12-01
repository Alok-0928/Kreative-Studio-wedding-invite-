import React, { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIsoDate(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatDisplayDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${String(d).padStart(2, '0')} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

export default function DatePickerField({ value, onChange, placeholder = 'Select wedding date' }) {
  const today = new Date();
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

  const initialDate = value ? new Date(`${value}T00:00:00`) : today;
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const stepMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="mt-1.5 flex items-center rounded-xl border border-ink/10 bg-white transition focus-within:border-maroon/50 focus-within:ring-4 focus-within:ring-maroon/10">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex flex-1 items-center justify-between px-4 py-3 text-left text-[15px] outline-none"
        >
          <span className={value ? 'font-medium text-ink' : 'text-muted/70'}>
            {value ? formatDisplayDate(value) : placeholder}
          </span>
          <Calendar className="h-4 w-4 text-maroon/75" />
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear wedding date"
            className="mr-2 grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-cream hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-ink/10 bg-ivory p-4 shadow-lift sm:w-[310px]">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-white text-ink hover:bg-cream"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="font-serif text-[16px] font-semibold text-ink">
              {MONTHS[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={() => stepMonth(1)}
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-white text-ink hover:bg-cream"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-muted">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-1">{d}</span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <span key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const isPast = iso < todayIso;
              const isSelected = iso === value;
              const isToday = iso === todayIso;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isPast}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`grid h-9 w-full place-items-center rounded-xl text-[13px] font-semibold transition ${
                    isSelected
                      ? 'bg-maroon text-white shadow-soft'
                      : isPast
                        ? 'cursor-not-allowed text-muted/35'
                        : isToday
                          ? 'border border-maroon/40 bg-white text-maroon hover:bg-cream'
                          : 'text-ink hover:bg-white'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
