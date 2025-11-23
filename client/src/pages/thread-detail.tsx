import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MessageSquare, Play } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getStoredEmail } from "@/lib/auth";
import type { Thread, Comment } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { saveToLocalStorage } from "@/lib/storage-sync";

export default function ThreadDetail() {
  const [, params] = useRoute("/threads/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const userEmail = getStoredEmail();
  const [commentContent, setCommentContent] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const threadId = params?.id;

  const extractYouTubeId = (url: string) => {
    const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const { data: thread, isLoading: threadLoading } = useQuery<Thread>({
    queryKey: ["/api/threads", threadId],
    enabled: !!threadId,
  });

  const { data: comments, isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ["/api/comments", threadId],
    enabled: !!threadId,
  });

  const createCommentMutation = useMutation({
    mutationFn: async (data: { content: string; youtubeUrl?: string }) => {
      return apiRequest("POST", "/api/comments", {
        threadId,
        content: data.content,
        authorEmail: userEmail,
        youtubeUrl: data.youtubeUrl,
      });
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments", threadId] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads", threadId] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      setCommentContent("");
      setYoutubeUrl("");
      await saveToLocalStorage();
      toast({
        title: "Comment posted",
        description: "Your comment has been added to the discussion",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to post comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) {
      toast({
        title: "Error",
        description: "Comment cannot be empty",
        variant: "destructive",
      });
      return;
    }
    createCommentMutation.mutate({ 
      content: commentContent,
      youtubeUrl: youtubeUrl.trim() || undefined,
    });
  };

  if (!threadId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Button
            variant="ghost"
            onClick={() => setLocation("/threads")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            All Threads
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        {threadLoading ? (
          <Card className="p-8">
            <Skeleton className="h-10 w-3/4 mb-4" />
            <div className="flex items-center gap-2 mb-6">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-40" />
            </div>
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3" />
          </Card>
        ) : !thread ? (
          <div className="text-center py-20">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Thread not found</h2>
            <p className="text-muted-foreground mb-6">This thread may have been deleted or doesn't exist</p>
            <Button onClick={() => setLocation("/threads")}>Back to Threads</Button>
          </div>
        ) : (
          <>
            <Card className="p-8">
              <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-thread-title">
                {thread.title}
              </h1>
              <div className="flex items-center gap-3 mb-6 flex-wrap">
                <span className="text-sm font-mono text-muted-foreground" data-testid="text-thread-author">
                  {thread.authorEmail}
                </span>
                <span className="text-sm text-muted-foreground">•</span>
                <span className="text-sm font-mono text-muted-foreground" data-testid="text-thread-time">
                  {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                </span>
                <Badge variant="secondary">Original Post</Badge>
              </div>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap max-w-prose" data-testid="text-thread-content">
                {thread.content}
              </p>
            </Card>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-xl font-semibold text-foreground">
                  {thread.commentCount} {thread.commentCount === 1 ? 'Comment' : 'Comments'}
                </h2>
              </div>

              {commentsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <Card key={i} className="p-6 border-l-2 border-l-muted pl-6">
                      <Skeleton className="h-4 w-32 mb-3" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-5/6" />
                    </Card>
                  ))}
                </div>
              ) : comments && comments.length > 0 ? (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <Card key={comment.id} className="p-6 border-l-2 border-l-muted pl-6" data-testid={`card-comment-${comment.id}`}>
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <span className="text-sm font-mono text-foreground font-medium" data-testid={`text-comment-author-${comment.id}`}>
                          {comment.authorEmail}
                        </span>
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className="text-sm font-mono text-muted-foreground" data-testid={`text-comment-time-${comment.id}`}>
                          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap mb-4" data-testid={`text-comment-content-${comment.id}`}>
                        {comment.content}
                      </p>
                      {comment.youtubeUrl && (
                        <div className="mt-4 rounded-md overflow-hidden" data-testid={`youtube-player-${comment.id}`}>
                          <iframe
                            width="100%"
                            height="250"
                            src={`https://www.youtube.com/embed/${extractYouTubeId(comment.youtubeUrl)}`}
                            title="YouTube video player"
                            allowFullScreen
                            className="w-full"
                          />
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground" data-testid="text-no-comments">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No comments yet. Be the first to share your thoughts!</p>
                </div>
              )}

              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Add a Comment</h3>
                <form onSubmit={handleSubmitComment} className="space-y-4">
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    className="min-h-32 resize-none text-base"
                    data-testid="input-comment"
                  />

                  <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold text-foreground mb-3">
                      <Play className="w-4 h-4 inline mr-2" />
                      Add YouTube Video (Optional)
                    </h4>
                    <input
                      type="text"
                      placeholder="Paste YouTube URL..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      data-testid="input-youtube-url"
                    />
                    {youtubeUrl && extractYouTubeId(youtubeUrl) && (
                      <div className="mt-3 rounded-md overflow-hidden">
                        <iframe
                          width="100%"
                          height="200"
                          src={`https://www.youtube.com/embed/${extractYouTubeId(youtubeUrl)}`}
                          title="YouTube video preview"
                          allowFullScreen
                          className="w-full"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={createCommentMutation.isPending || !commentContent.trim()}
                      data-testid="button-post-comment"
                    >
                      {createCommentMutation.isPending ? "Posting..." : "Post Comment"}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
