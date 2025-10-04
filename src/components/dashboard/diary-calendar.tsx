"use client";

import { isSameDay } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import type { VideoEntry } from '@/lib/types';

type DiaryCalendarProps = {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  entries: VideoEntry[];
};

export default function DiaryCalendar({ selectedDate, onSelectDate, entries }: DiaryCalendarProps) {
  const entryDates = entries.map(entry => new Date(entry.date));

  const modifiers = {
    hasEntry: (date: Date) => entryDates.some(entryDate => isSameDay(date, entryDate)),
  };

  const modifiersStyles = {
    hasEntry: {
      position: 'relative',
    },
  };
  
  const EntryDot = () => (
    <div style={{
      position: 'absolute',
      bottom: '6px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '5px',
      height: '5px',
      borderRadius: '50%',
      backgroundColor: 'hsl(var(--accent))',
    }} />
  );

  return (
    <Calendar
      mode="single"
      selected={selectedDate}
      onSelect={(date) => onSelectDate(date || new Date())}
      className="p-0"
      modifiers={modifiers}
      modifiersStyles={modifiersStyles}
      components={{
        DayContent: (props) => {
          const hasEntry = modifiers.hasEntry(props.date);
          return (
            <div className="relative w-full h-full flex items-center justify-center">
              <span>{props.date.getDate()}</span>
              {hasEntry && <EntryDot />}
            </div>
          );
        },
      }}
    />
  );
}
