import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { getStoredEmail } from "@/lib/auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertThreadSchema } from "@shared/schema";
import type { InsertThread } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { saveToLocalStorage } from "@/lib/storage-sync";

export default function NewThread() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const userEmail = getStoredEmail();

  const form = useForm<InsertThread>({
    resolver: zodResolver(insertThreadSchema),
    defaultValues: {
      title: "",
      content: "",
      authorEmail: userEmail || "",
    },
  });

  const createThreadMutation = useMutation({
    mutationFn: async (data: InsertThread) => {
      return apiRequest("POST", "/api/threads", data);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      await saveToLocalStorage();
      toast({
        title: "Thread created",
        description: "Your discussion thread has been published",
      });
      setLocation("/threads");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create thread. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertThread) => {
    createThreadMutation.mutate({
      ...data,
      authorEmail: userEmail || "",
    });
  };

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
            Back
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <Card className="p-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Create New Thread</h1>
          <p className="text-muted-foreground mb-8">
            Start a discussion and engage with the community
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thread Title</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="What's your discussion about?"
                        className="text-xl"
                        data-testid="input-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Share your thoughts, ask questions, or start a conversation..."
                        className="min-h-48 resize-none text-base"
                        data-testid="input-content"
                      />
                    </FormControl>
                    <p className="text-sm text-muted-foreground mt-2">
                      Take your time to write thoughtful content. Line breaks will be preserved.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-4 pt-4">
                <Button
                  type="submit"
                  disabled={createThreadMutation.isPending}
                  className="flex-1 sm:flex-initial"
                  data-testid="button-create"
                >
                  {createThreadMutation.isPending ? "Creating..." : "Create Thread"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/threads")}
                  disabled={createThreadMutation.isPending}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </main>
    </div>
  );
}
