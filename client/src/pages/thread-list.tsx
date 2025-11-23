import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessageSquare, Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getStoredEmail, clearStoredEmail } from "@/lib/auth";
import type { Thread } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function ThreadList() {
  const [, setLocation] = useLocation();
  const userEmail = getStoredEmail();

  const { data: threads, isLoading } = useQuery<Thread[]>({
    queryKey: ["/api/threads"],
  });

  const handleLogout = () => {
    clearStoredEmail();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-foreground">Forum</h1>
            <span className="text-sm text-muted-foreground font-mono" data-testid="text-user-email">
              {userEmail}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setLocation("/threads/new")}
              data-testid="button-new-thread"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Thread
            </Button>
            <Button
              variant="outline"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="space-y-4">
          {isLoading ? (
            <>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6">
                  <Skeleton className="h-8 w-3/4 mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6 mb-4" />
                  <Skeleton className="h-4 w-1/3" />
                </Card>
              ))}
            </>
          ) : !threads || threads.length === 0 ? (
            <div className="text-center py-20">
              <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-foreground mb-2" data-testid="text-no-threads">
                No threads yet
              </h2>
              <p className="text-muted-foreground mb-6">
                Start the first discussion in this community
              </p>
              <Button onClick={() => setLocation("/threads/new")} data-testid="button-start-first">
                <Plus className="w-4 h-4 mr-2" />
                Create Thread
              </Button>
            </div>
          ) : (
            threads.map((thread) => (
              <Link key={thread.id} href={`/threads/${thread.id}`}>
                <a data-testid={`link-thread-${thread.id}`}>
                  <Card className="p-6 hover-elevate active-elevate-2 transition-all cursor-pointer">
                    <h2 className="text-xl font-semibold text-foreground mb-3 hover:underline">
                      {thread.title}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                      {thread.content}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground font-mono flex-wrap">
                      <span data-testid={`text-author-${thread.id}`}>{thread.authorEmail}</span>
                      <span>•</span>
                      <span data-testid={`text-time-${thread.id}`}>
                        {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1" data-testid={`text-comment-count-${thread.id}`}>
                        <MessageSquare className="w-4 h-4" />
                        {thread.commentCount} {thread.commentCount === 1 ? 'comment' : 'comments'}
                      </span>
                    </div>
                  </Card>
                </a>
              </Link>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
