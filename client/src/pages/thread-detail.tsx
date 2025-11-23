import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MessageSquare, Music, Loader } from "lucide-react";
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
  const [convertingAudio, setConvertingAudio] = useState(false);
  const [convertedAudio, setConvertedAudio] = useState<{ file: string; url: string } | null>(null);

  const threadId = params?.id;

  const { data: thread, isLoading: threadLoading } = useQuery<Thread>({
    queryKey: ["/api/threads", threadId],
    enabled: !!threadId,
  });

  const { data: comments, isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ["/api/comments", threadId],
    enabled: !!threadId,
  });

  const createCommentMutation = useMutation({
    mutationFn: async (data: { content: string }) => {
      return apiRequest("POST", "/api/comments", {
        threadId,
        content: data.content,
        authorEmail: userEmail,
      });
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments", threadId] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads", threadId] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      setCommentContent("");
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

  const handleConvertYoutube = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter a YouTube URL",
        variant: "destructive",
      });
      return;
    }

    setConvertingAudio(true);
    try {
      const response = await apiRequest("POST", "/api/convert-youtube-to-audio", {
        youtubeUrl,
      });
      const filename = response.audioFile.split('/').pop();
      setConvertedAudio({
        file: filename,
        url: `/api/audio/${filename}`,
      });
      toast({
        title: "Success",
        description: "YouTube video converted to audio!",
      });
      setYoutubeUrl("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to convert YouTube video. Please check the URL and try again.",
        variant: "destructive",
      });
    } finally {
      setConvertingAudio(false);
    }
  };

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
    createCommentMutation.mutate({ content: commentContent });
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
                      {comment.audioUrl && (
                        <div className="flex items-center gap-3 bg-secondary/50 p-4 rounded-md">
                          <Music className="w-4 h-4 text-muted-foreground" />
                          <audio controls className="flex-1" data-testid={`audio-player-${comment.id}`}>
                            <source src={comment.audioUrl} type="audio/mpeg" />
                            Your browser does not support the audio element.
                          </audio>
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
                    <h4 className="text-sm font-semibold text-foreground mb-3">Add Audio from YouTube (Optional)</h4>
                    <form onSubmit={handleConvertYoutube} className="space-y-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Paste YouTube URL..."
                          value={youtubeUrl}
                          onChange={(e) => setYoutubeUrl(e.target.value)}
                          disabled={convertingAudio}
                          className="flex-1 px-3 py-2 text-sm border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          data-testid="input-youtube-url"
                        />
                        <Button
                          type="submit"
                          disabled={convertingAudio || !youtubeUrl.trim()}
                          variant="outline"
                          size="sm"
                          data-testid="button-convert-youtube"
                        >
                          {convertingAudio ? (
                            <>
                              <Loader className="w-4 h-4 mr-2 animate-spin" />
                              Converting...
                            </>
                          ) : (
                            <>
                              <Music className="w-4 h-4 mr-2" />
                              Convert
                            </>
                          )}
                        </Button>
                      </div>

                      {convertedAudio && (
                        <div className="bg-secondary/50 p-3 rounded-md flex items-center gap-3">
                          <Music className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <audio controls className="flex-1 h-8" data-testid="audio-preview">
                            <source src={convertedAudio.url} type="audio/mpeg" />
                          </audio>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setConvertedAudio(null)}
                            data-testid="button-remove-audio"
                          >
                            Remove
                          </Button>
                        </div>
                      )}
                    </form>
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
