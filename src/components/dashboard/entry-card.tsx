"use client";

import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle, Video } from 'lucide-react';
import type { VideoEntry } from '@/lib/types';
import { useVideoDiary } from '@/hooks/use-video-diary';


type EntryCardProps = {
  entry: VideoEntry;
  onPlay: (videoUrl: string) => void;
};

export default function EntryCard({ entry, onPlay }: EntryCardProps) {
  const { getVideoUrl } = useVideoDiary();
  const videoUrl = getVideoUrl(entry.id);

  const handlePlayClick = () => {
    if (videoUrl) {
      onPlay(videoUrl);
    }
  };

  return (
    <Card className="overflow-hidden group">
      <CardContent className="p-0">
        <div className="aspect-video bg-secondary flex items-center justify-center relative">
          <Video className="h-16 w-16 text-muted-foreground" />
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-20 w-20" onClick={handlePlayClick} disabled={!videoUrl}>
              <PlayCircle className="h-16 w-16 text-white" />
            </Button>
          </div>
        </div>
        <div className="p-4">
          <h4 className="font-semibold">Diary Entry</h4>
          <p className="text-sm text-muted-foreground">{format(new Date(entry.date), 'PPpp')}</p>
        </div>
      </CardContent>
    </Card>
  );
}
