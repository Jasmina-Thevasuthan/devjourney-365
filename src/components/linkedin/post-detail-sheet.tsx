"use client";

import * as React from "react";
import Image from "next/image";
import { Copy, Sparkles, Send, Undo2, CheckCircle2, Upload, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { PostStatusBadge } from "@/components/linkedin/post-status-badge";
import { generateLinkedInDraft } from "@/lib/generate-linkedin-draft";
import {
  saveDraftAction,
  setReadyToPublishAction,
  backToDraftAction,
  markPublishedAction,
  saveEngagementNotesAction,
  uploadLinkedInImageAction,
  removeLinkedInImageAction,
} from "@/app/(dashboard)/linkedin/actions";
import type { LinkedInPost } from "@/lib/linkedin-data";
import type { WeekSummary } from "@/lib/week-summary";
import type { LinkedInEra } from "@/config/linkedin-content-plan";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function imageUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/screenshots/${path}`;
}

export function PostDetailSheet({
  post,
  open,
  onOpenChange,
}: {
  post: (LinkedInPost & { era: LinkedInEra; weekSummary: WeekSummary }) | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [draft, setDraft] = React.useState(post?.draftContent ?? "");
  const [engagementNotes, setEngagementNotes] = React.useState(post?.engagementNotes ?? "");
  const [publishedUrl, setPublishedUrl] = React.useState(post?.publishedUrl ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!post) return null;

  function handleGenerateDraft() {
    if (!post) return;
    const generated = generateLinkedInDraft(post.era, post.weekSummary);
    setDraft(generated);
    startTransition(() => saveDraftAction(post.weekNumber, generated));
  }

  function handleSaveDraft() {
    if (!post) return;
    startTransition(() => saveDraftAction(post.weekNumber, draft));
  }

  function handleCopy() {
    navigator.clipboard.writeText(draft).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleMarkPublished() {
    if (!post) return;
    setError(null);
    startTransition(async () => {
      try {
        await markPublishedAction(post.weekNumber, publishedUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not mark as published.");
      }
    });
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !post) return;
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      await uploadLinkedInImageAction(post.weekNumber, formData);
    });
    event.target.value = "";
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="gap-2 border-b">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Week {post.weekNumber}</Badge>
            <PostStatusBadge status={post.status} />
          </div>
          <SheetTitle className="text-left text-lg">
            {post.era.titlePattern.replace("{week}", String(post.weekNumber))}
          </SheetTitle>
          <SheetDescription className="text-left">{post.era.angle}</SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-6 px-4 pb-8 pt-2 sm:px-6">
            <div className="rounded-lg bg-accent/40 p-3 text-sm">
              <p className="font-medium text-accent-foreground">What to upload</p>
              <p className="mt-1 text-muted-foreground">{post.era.uploadIdea}</p>
              <p className="mt-2 font-medium text-accent-foreground">Achievement to highlight</p>
              <p className="mt-1 text-muted-foreground">{post.era.achievementHighlight}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {post.era.hashtags.map((tag) => (
                <Badge key={tag} variant="outline" className="font-normal">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Days completed</p>
                <p className="font-medium">
                  {post.weekSummary.daysCompleted}/{post.weekSummary.totalDaysInWeek}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Hours logged</p>
                <p className="font-medium">{Math.round(post.weekSummary.totalMinutes / 60)}h</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Assignments passed</p>
                <p className="font-medium">{post.weekSummary.assignmentsPassed}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Topics</p>
                <p className="truncate font-medium">{post.weekSummary.topics.length}</p>
              </div>
            </div>

            <Separator />

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Post Draft</h3>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={handleGenerateDraft} disabled={isPending}>
                  <Sparkles className="size-3.5" /> Generate from real data
                </Button>
              </div>
              <Textarea
                className="mt-2"
                rows={10}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={handleSaveDraft}
                placeholder="Write your update, or generate one from this week's real progress."
                disabled={isPending}
              />
              <div className="mt-2 flex gap-2">
                <Button variant="outline" size="sm" className="gap-1.5" onClick={handleCopy}>
                  <Copy className="size-3.5" /> {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Images</h3>
              {post.imagePaths.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {post.imagePaths.map((path) => (
                    <div key={path} className="group relative aspect-square overflow-hidden rounded-lg border">
                      <a href={imageUrl(path)} target="_blank" rel="noopener noreferrer">
                        <Image src={imageUrl(path)} alt="Post image" fill sizes="120px" className="object-cover" unoptimized />
                      </a>
                      <button
                        onClick={() => startTransition(() => removeLinkedInImageAction(post.weekNumber, path))}
                        className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100"
                        aria-label="Remove image"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              <Button variant="outline" size="sm" className="mt-2 gap-2" onClick={() => fileInputRef.current?.click()}>
                <Upload className="size-3.5" /> Upload Image
              </Button>
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <div className="flex flex-wrap gap-2">
              {post.status === "draft" ? (
                <Button size="sm" className="gap-1.5" onClick={() => startTransition(() => setReadyToPublishAction(post.weekNumber))} disabled={isPending}>
                  <Send className="size-3.5" /> Mark Ready to Publish
                </Button>
              ) : null}
              {post.status === "ready_to_publish" ? (
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => startTransition(() => backToDraftAction(post.weekNumber))} disabled={isPending}>
                  <Undo2 className="size-3.5" /> Back to Draft
                </Button>
              ) : null}
            </div>

            {post.status === "ready_to_publish" || post.status === "published" ? (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-semibold">Publishing</h3>
                  <div className="mt-2 flex flex-col gap-3">
                    <div>
                      <Label htmlFor="published-url" className="text-xs text-muted-foreground">
                        Published Post URL
                      </Label>
                      <Input
                        id="published-url"
                        value={publishedUrl}
                        onChange={(e) => setPublishedUrl(e.target.value)}
                        placeholder="https://www.linkedin.com/posts/..."
                        disabled={isPending || post.status === "published"}
                      />
                    </div>
                    {post.status === "ready_to_publish" ? (
                      <Button size="sm" className="w-fit gap-1.5" onClick={handleMarkPublished} disabled={isPending}>
                        <CheckCircle2 className="size-3.5" /> Mark Published
                      </Button>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Published {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}
                      </p>
                    )}
                    <div>
                      <Label htmlFor="engagement-notes" className="text-xs text-muted-foreground">
                        Engagement (record manually)
                      </Label>
                      <Textarea
                        id="engagement-notes"
                        rows={2}
                        value={engagementNotes}
                        onChange={(e) => setEngagementNotes(e.target.value)}
                        onBlur={() => startTransition(() => saveEngagementNotesAction(post.weekNumber, engagementNotes))}
                        placeholder="e.g. 45 likes, 6 comments, 1 recruiter DM"
                        disabled={isPending}
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
