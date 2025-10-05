"use client";

import { useState, useEffect, useCallback } from 'react';
import { format, isSameDay } from 'date-fns';
import type { VideoEntry } from '@/lib/types';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';

const DIARY_METADATA_KEY = 'videoDiaryEntries_metadata';
const APP_FOLDER_NAME = 'Video Diary Pro';

async function getOrCreateAppFolder(): Promise<string> {
    await window.gapi.client.load('drive', 'v3');
    const response = await window.gapi.client.drive.files.list({
        q: `mimeType='application/vnd.google-apps.folder' and name='${APP_FOLDER_NAME}' and trashed=false`,
        fields: 'files(id)',
    });

    if (response.result.files && response.result.files.length > 0) {
        return response.result.files[0].id!;
    } else {
        const fileMetadata = {
            name: APP_FOLDER_NAME,
            mimeType: 'application/vnd.google-apps.folder',
        };
        const response = await window.gapi.client.drive.files.create({
            resource: fileMetadata,
            fields: 'id',
        });
        return response.result.id!;
    }
}

export function useVideoDiary() {
    const [entries, setEntries] = useState<VideoEntry[]>([]);
    const { toast } = useToast();
    const { user, gapiInitialized } = useAuth();
    const [initialized, setInitialized] = useState(false);
    
    const getMetadataKey = useCallback(() => `${DIARY_METADATA_KEY}_${user?.uid}`, [user]);

    useEffect(() => {
        if (gapiInitialized && user) {
            try {
                const storedEntriesJSON = localStorage.getItem(getMetadataKey());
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
            } finally {
                setInitialized(true);
            }
        } else if (!user) {
            setEntries([]);
            setInitialized(false);
        }
    }, [gapiInitialized, user, toast, getMetadataKey]);

    const saveEntriesToStorage = (updatedEntries: VideoEntry[]) => {
        if (!user) return;
        try {
            localStorage.setItem(getMetadataKey(), JSON.stringify(updatedEntries));
        } catch (error) {
            console.error("Failed to save entries to localStorage", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not save your new entry's metadata.",
            });
        }
    };

    const addEntry = async (videoBlob: Blob, entryDate: Date) => {
        if (!window.gapi?.client?.drive) {
            toast({ variant: 'destructive', title: 'Google Drive not ready' });
            return;
        }

        const todayStr = format(entryDate, 'yyyy-MM-dd');
        if (entries.some(e => e.date.startsWith(todayStr))) {
            toast({
                variant: "destructive",
                title: "Entry already exists",
                description: "You have already created an entry for today.",
            });
            return;
        }

        try {
            const appFolderId = await getOrCreateAppFolder();
            const fileName = `video-diary-${entryDate.toISOString()}.webm`;

            const metadata = {
                name: fileName,
                parents: [appFolderId],
            };

            const form = new FormData();
            form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
            form.append('file', videoBlob);
            
            const uploadResponse = await window.gapi.client.request({
                path: '/upload/drive/v3/files',
                method: 'POST',
                params: { uploadType: 'multipart' },
                body: form
            });

            if (uploadResponse.status !== 200) {
                throw new Error('Upload failed');
            }

            const newEntry: VideoEntry = {
                id: uploadResponse.result.id!,
                date: entryDate.toISOString(),
            };

            const updatedEntries = [...entries, newEntry].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setEntries(updatedEntries);
            saveEntriesToStorage(updatedEntries);

            toast({
                title: "Entry Saved!",
                description: "Your video diary entry has been successfully saved to Google Drive.",
            });
        } catch (error) {
            console.error("Failed to upload to Google Drive", error);
            toast({
                variant: "destructive",
                title: "Upload Error",
                description: "Could not save your video to Google Drive.",
            });
        }
    };

    const getEntryForDate = useCallback((date: Date): VideoEntry | undefined => {
        return entries.find(entry => isSameDay(new Date(entry.date), date));
    }, [entries]);

    const getVideoUrl = async (fileId: string): Promise<string | null> => {
        try {
            const accessToken = window.gapi.auth.getToken().access_token;
            const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch video');
            }

            const blob = await response.blob();
            return URL.createObjectURL(blob);
        } catch (error) {
            console.error("Error fetching video from Google Drive", error);
            toast({
                variant: "destructive",
                title: "Playback Error",
                description: "Could not retrieve the video from Google Drive.",
            });
            return null;
        }
    };

    return { entries, addEntry, getEntryForDate, getVideoUrl, initialized };
}
