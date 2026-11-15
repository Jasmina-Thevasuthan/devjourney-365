"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronDown, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import { removeScreenshotAction, saveGithubUrlAction, uploadScreenshotAction } from "@/app/(dashboard)/daily/actions";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function screenshotUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/screenshots/${path}`;
}

/** Optional extras (GitHub link, screenshots), tucked away so they don't crowd the daily flow.
 * Opens automatically when the day already has any of them, so nothing saved is ever hidden. */
export function MoreDetails({
  dayNumber,
  githubUrl: initialGithubUrl,
  screenshotPaths,
}: {
  dayNumber: number;
  githubUrl: string;
  screenshotPaths: string[];
}) {
  const [githubUrl, setGithubUrl] = React.useState(initialGithubUrl);
  const lastSavedUrl = React.useRef(initialGithubUrl);
  const linkStatus = useSaveStatus();
  const fileStatus = useSaveStatus();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const hasContent = Boolean(initialGithubUrl) || screenshotPaths.length > 0;

  async function saveLink() {
    if (githubUrl === lastSavedUrl.current) return;
    const ok = await linkStatus.run(() => saveGithubUrlAction(dayNumber, githubUrl));
    if (ok) lastSavedUrl.current = githubUrl;
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    fileStatus.run(() => uploadScreenshotAction(dayNumber, formData));
  }

  return (
    <details className="group rounded-lg border" open={hasContent}>
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
        <span>
          GitHub link &amp; screenshots <span className="font-normal text-muted-foreground">(optional)</span>
        </span>
        <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-4 border-t px-4 py-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={`github-${dayNumber}`}>GitHub link</Label>
            <SaveStatus state={linkStatus.state} />
          </div>
          <Input
            id={`github-${dayNumber}`}
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            onBlur={saveLink}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveLink();
            }}
            placeholder="https://github.com/you/devjourney-365"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">Screenshots</span>
            <SaveStatus state={fileStatus.state} />
          </div>
          {screenshotPaths.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {screenshotPaths.map((path) => (
                <div key={path} className="group/shot relative aspect-square overflow-hidden rounded-md border">
                  <a href={screenshotUrl(path)} target="_blank" rel="noopener noreferrer">
                    <Image src={screenshotUrl(path)} alt="Screenshot" fill sizes="120px" className="object-cover" unoptimized />
                  </a>
                  <button
                    type="button"
                    onClick={() => fileStatus.run(() => removeScreenshotAction(dayNumber, path))}
                    className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow sm:opacity-0 sm:group-hover/shot:opacity-100"
                    aria-label="Remove screenshot"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit gap-2"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-3.5" /> Upload screenshot
          </Button>
        </div>
      </div>
    </details>
  );
}
