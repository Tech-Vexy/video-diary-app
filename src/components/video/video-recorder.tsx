"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Video, Mic, StopCircle, RefreshCw, Save, CameraOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type VideoRecorderProps = {
  onSave: (videoBlob: Blob) => void;
  onCancel: () => void;
};

type RecorderState = 'idle' | 'requesting' | 'ready' | 'recording' | 'preview' | 'error';

export default function VideoRecorder({ onSave, onCancel }: VideoRecorderProps) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [recorderState, setRecorderState] = useState<RecorderState>('idle');
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const setupMediaStream = useCallback(async () => {
    setRecorderState('requesting');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera not supported on this browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // Mute preview to avoid feedback
      }
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setRecordedChunks((prev) => [...prev, event.data]);
        }
      };
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setRecorderState('preview');
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
      };
      setRecorderState('ready');
    } catch (err) {
      console.error('Error accessing media devices.', err);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please allow camera and microphone access in your browser settings to record a video.',
      });
      setRecorderState('error');
    }
  }, [toast]);
  
  useEffect(() => {
    setupMediaStream();

    return () => {
      if (mediaRecorderRef.current?.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [setupMediaStream]);

  const startRecording = () => {
    if (mediaRecorderRef.current && recorderState === 'ready') {
      setRecordedChunks([]);
      mediaRecorderRef.current.start();
      setRecorderState('recording');
      timerIntervalRef.current = setInterval(() => {
        setTimer(prev => {
            if(prev >= 300) { // 5 minute limit
                stopRecording();
                return 300;
            }
            return prev + 1;
        });
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recorderState === 'recording') {
      mediaRecorderRef.current.stop();
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      setTimer(0);
    }
  };
  
  const handleRetake = () => {
    setRecordedChunks([]);
    setVideoUrl(null);
    setupMediaStream();
  };

  const handleSave = () => {
    const videoBlob = new Blob(recordedChunks, { type: 'video/webm' });
    onSave(videoBlob);
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  const renderContent = () => {
    switch (recorderState) {
      case 'idle':
      case 'requesting':
        return <div className="flex flex-col items-center justify-center h-full text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin mb-4" />Requesting camera access...</div>;
      case 'error':
        return <Alert variant="destructive" className="m-auto">
          <CameraOff className="h-4 w-4" />
          <AlertTitle>Camera Error</AlertTitle>
          <AlertDescription>Could not access the camera. Please check your browser permissions and try again.</AlertDescription>
          <Button onClick={setupMediaStream} className="mt-4">Retry</Button>
        </Alert>;
      case 'ready':
      case 'recording':
      case 'preview':
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center">
             {recorderState === 'recording' && (
                <div className="absolute top-4 left-4 z-10 bg-destructive text-destructive-foreground px-3 py-1 rounded-full flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>
                    <span>{formatTime(timer)} / 05:00</span>
                </div>
            )}
            <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-cover bg-black rounded-md ${recorderState === 'preview' ? 'hidden' : 'block'}`}></video>
            {recorderState === 'preview' && videoUrl && (
              <video src={videoUrl} controls className="w-full h-full object-contain bg-black rounded-md"></video>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1 bg-secondary rounded-lg overflow-hidden">
        {renderContent()}
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <div className="flex gap-2">
          {recorderState === 'ready' && <Button onClick={startRecording} className="bg-destructive hover:bg-destructive/90"><Mic className="mr-2 h-4 w-4" />Record</Button>}
          {recorderState === 'recording' && <Button onClick={stopRecording}><StopCircle className="mr-2 h-4 w-4" />Stop</Button>}
          {recorderState === 'preview' && (
            <>
              <Button variant="outline" onClick={handleRetake}><RefreshCw className="mr-2 h-4 w-4" />Retake</Button>
              <Button onClick={handleSave} className="bg-accent text-accent-foreground hover:bg-accent/90"><Save className="mr-2 h-4 w-4" />Save Entry</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
