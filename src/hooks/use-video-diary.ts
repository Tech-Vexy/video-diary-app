"use client";

import { useState, useEffect, useCallback } from 'react';
import { format, isSameDay } from 'date-fns';
import type { VideoEntry } from '@/lib/types';
import { useToast } from './use-toast';

const DIARY_STORAGE_KEY = 'videoDiaryEntries';

// In-memory store for blobs as they can't be stored in localStorage directly
const videoBlobStore: Map<string, Blob> = new Map();

export function useVideoDiary() {
  const [entries, setEntries] = useState<VideoEntry[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedEntriesJSON = localStorage.getItem(DIARY_STORAGE_KEY);
      if (storedEntriesJSON) {
        setEntries(JSON.parse(storedEntriesJSON));
      }
    } catch (error) {
      console.error("Failed to load entries from localStorage", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load your saved entries.",
      });
    }
  }, [toast]);

  const saveEntriesToStorage = (updatedEntries: VideoEntry[]) => {
    try {
      localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(updatedEntries));
    } catch (error) {
      console.error("Failed to save entries to localStorage", error);
       toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save your new entry.",
      });
    }
  };

  const addEntry = (videoBlob: Blob, entryDate: Date) => {
    const todayStr = format(entryDate, 'yyyy-MM-dd');
    if (entries.some(e => e.date.startsWith(todayStr))) {
        toast({
            variant: "destructive",
            title: "Entry already exists",
            description: "You have already created an entry for today.",
        });
        return;
    }

    const newEntry: VideoEntry = {
      id: crypto.randomUUID(),
      date: entryDate.toISOString(),
    };

    videoBlobStore.set(newEntry.id, videoBlob);

    const updatedEntries = [...entries, newEntry].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setEntries(updatedEntries);
    saveEntriesToStorage(updatedEntries);

    toast({
        title: "Entry Saved!",
        description: "Your video diary entry has been successfully saved.",
    });
  };

  const getEntryForDate = useCallback((date: Date): VideoEntry | undefined => {
    return entries.find(entry => isSameDay(new Date(entry.date), date));
  }, [entries]);

  const getVideoUrl = (id: string): string | null => {
    const blob = videoBlobStore.get(id);
    if (blob) {
      return URL.createObjectURL(blob);
    }
    // In a real app, this would fetch from Google Drive.
    // For this simulation, if it's not in memory, it's "lost" on refresh.
    return null;
  };

  return { entries, addEntry, getEntryForDate, getVideoUrl };
}
