"use client";

import { useState, useEffect } from 'react';
import { format, isSameDay } from 'date-fns';
import { useVideoDiary } from '@/hooks/use-video-diary';
import DiaryCalendar from './diary-calendar';
import EntryCard from './entry-card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import VideoRecorder from '@/components/video/video-recorder';
import { PlusCircle, Video } from 'lucide-react';

export default function DashboardClient() {
  const { entries, addEntry, getEntryForDate, getVideoUrl, initialized } = useVideoDiary();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isRecording, setIsRecording] = useState(false);
  const [isViewing, setIsViewing] = useState(false);
  const [viewingUrl, setViewingUrl] = useState<string | null>(null);

  const entriesForSelectedDay = entries.filter(entry => 
    isSameDay(new Date(entry.date), selectedDate)
  );
  
  const todayEntry = getEntryForDate(new Date());

  const handleSaveVideo = (videoBlob: Blob) => {
    addEntry(videoBlob, new Date());
    setIsRecording(false);
  };

  const handlePlay = async (videoId: string) => {
    const url = await getVideoUrl(videoId);
    if (url) {
      setViewingUrl(url);
      setIsViewing(true);
    }
  };

  if (!initialized) {
      return (
          <div className="flex items-center justify-center h-full">
              <p>Initializing Video Diary...</p>
          </div>
      );
  }
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-1 flex flex-col gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Your Diary</CardTitle>
          </CardHeader>
          <CardContent>
            <DiaryCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              entries={entries}
            />
          </CardContent>
        </Card>
        <Card>
           <CardHeader>
            <CardTitle>Today's Entry</CardTitle>
          </CardHeader>
          <CardContent>
            {todayEntry ? (
              <p className="text-muted-foreground">You've already recorded your entry for today. Great job!</p>
            ) : (
              <Button onClick={() => setIsRecording(true)} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                <PlusCircle className="mr-2 h-4 w-4" /> Record Today's Entry
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card className="min-h-[400px]">
          <CardHeader>
            <CardTitle>Entries for {format(selectedDate, 'MMMM d, yyyy')}</CardTitle>
          </CardHeader>
          <CardContent>
            {entriesForSelectedDay.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {entriesForSelectedDay.map(entry => (
                  <EntryCard key={entry.id} entry={entry} onPlay={handlePlay} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Video className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No entries for this day</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isSameDay(selectedDate, new Date()) && !todayEntry ? "Ready to record today's memory?" : "Select another day to view past entries."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Dialog open={isRecording} onOpenChange={setIsRecording}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>New Video Entry</DialogTitle>
            <DialogDescription>
              Record a short video of your day. Your video is private and secure.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 min-h-0">
            <VideoRecorder onSave={handleSaveVideo} onCancel={() => setIsRecording(false)} />
          </div>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isViewing} onOpenChange={setIsViewing}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Viewing Entry</DialogTitle>
          </DialogHeader>
          {viewingUrl && (
            <video src={viewingUrl} controls autoPlay className="w-full rounded-md" onEnded={() => URL.revokeObjectURL(viewingUrl)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
