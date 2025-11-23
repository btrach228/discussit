import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MessageSquare, Users, Sparkles } from "lucide-react";
import { setStoredEmail } from "@/lib/auth";
import heroImage from "@assets/generated_images/community_discussion_hero_image.png";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleGetStarted = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Please enter your email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setStoredEmail(email);
    setLocation("/threads");
  };

  return (
    <div className="min-h-screen">
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/60" />
        
        <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
          <Card className="backdrop-blur-md bg-background/80 border-card-border p-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Join Meaningful Conversations
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Connect with a vibrant community, share ideas, and engage in thoughtful discussions
            </p>
            
            <form onSubmit={handleGetStarted} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 text-base"
                  data-testid="input-email"
                />
                <Button 
                  type="submit"
                  size="lg"
                  className="whitespace-nowrap"
                  data-testid="button-get-started"
                >
                  Get Started
                </Button>
              </div>
              {error && (
                <p className="text-sm text-destructive text-left" data-testid="text-error">
                  {error}
                </p>
              )}
            </form>

            <p className="mt-6 text-sm text-muted-foreground">
              Join 2,500+ active discussions
            </p>
          </Card>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-foreground">
                Start Meaningful Conversations
              </h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <MessageSquare className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Rich Discussions</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Create threads on any topic and engage in detailed conversations with nested comments
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <Users className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Active Community</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Connect with diverse perspectives and build relationships through shared interests
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <Sparkles className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Simple & Clean</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Focus on what matters - the conversation. No distractions, just pure engagement
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-foreground">
                Stay Connected
              </h2>
              <Card className="p-6 space-y-6">
                <div className="space-y-2">
                  <div className="text-4xl font-bold text-primary">2,500+</div>
                  <p className="text-muted-foreground">Active discussions happening right now</p>
                </div>
                <div className="space-y-2">
                  <div className="text-4xl font-bold text-primary">10,000+</div>
                  <p className="text-muted-foreground">Community members sharing ideas</p>
                </div>
                <div className="space-y-2">
                  <div className="text-4xl font-bold text-primary">50,000+</div>
                  <p className="text-muted-foreground">Comments and thoughtful replies</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 bg-card border-t border-border">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm text-muted-foreground">
            Built with React • Open Source
          </p>
        </div>
      </footer>
    </div>
  );
}
