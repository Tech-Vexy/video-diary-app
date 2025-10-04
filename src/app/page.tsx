import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Clapperboard, Cloud, Bell, Shield } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const features = [
  {
    icon: <Clapperboard className="h-8 w-8 text-primary" />,
    title: 'Daily Video Entries',
    description: 'Easily record short video clips of your day using your device\'s camera.',
  },
  {
    icon: <Cloud className="h-8 w-8 text-primary" />,
    title: 'Secure Cloud Storage',
    description: 'Your memories are safely stored and always accessible from your personal Google Drive.',
  },
  {
    icon: <Bell className="h-8 w-8 text-primary" />,
    title: 'Daily Reminders',
    description: 'Get gentle notifications to encourage you to capture a memory each day.',
  },
  {
    icon: <Shield className="h-8 w-8 text-primary" />,
    title: 'Private & Secure',
    description: 'Your diary is for your eyes only. All videos are stored privately by default.',
  },
];

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'landing-hero');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <AppLogo />
          <h1 className="text-xl font-bold text-foreground">Video Diary Pro</h1>
        </div>
        <Button asChild>
          <Link href="/dashboard">Get Started</Link>
        </Button>
      </header>

      <main className="flex-grow">
        <section className="container mx-auto px-4 py-16 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold font-headline mb-4 text-foreground">
              Capture Your Life, One Day at a Time
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Video Diary Pro helps you create a visual timeline of your life. Record your thoughts, celebrate milestones, and watch your story unfold.
            </p>
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90" asChild>
              <Link href="/dashboard">Start Your Diary Today</Link>
            </Button>
          </div>
        </section>
        
        {heroImage && (
          <section className="container mx-auto px-4">
            <div className="relative aspect-[16/9] w-full max-w-5xl mx-auto rounded-xl shadow-2xl overflow-hidden">
               <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover"
                data-ai-hint={heroImage.imageHint}
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
          </section>
        )}

        <section className="container mx-auto px-4 py-24">
          <h3 className="text-3xl font-bold text-center mb-12 font-headline">Features You'll Love</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center bg-card">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    {feature.icon}
                  </div>
                  <CardTitle className="pt-4">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-secondary text-secondary-foreground py-6">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; {new Date().getFullYear()} Video Diary Pro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
