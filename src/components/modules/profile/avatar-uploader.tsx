"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { UserAvatar } from "@/components/modules/public/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { useUploadAvatar } from "@/hooks/user.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { User } from "@/types";
import {
  PROFILE_IMAGE_ACCEPT,
  validateProfileImage,
} from "@/validation/user.validation";

/**
 * Photo uploader: preview, client-side checks (JPEG/PNG, 5 MB), then a single
 * multipart POST with the `profileImage` field.
 */
export function AvatarUploader({ user }: { user: User }) {
  const upload = useUploadAvatar();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!selected) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(selected);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selected]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;

    const validationError = validateProfileImage(file);
    setError(validationError);
    if (validationError) return;

    setSelected(file);
  };

  const clearSelection = () => {
    setSelected(null);
    setError(undefined);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleUpload = () => {
    if (!selected) return;

    upload.mutate(selected, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Photo updated",
          description: "Your new profile photo shows in the top bar.",
        });
        clearSelection();
      },
      onError: (uploadError) =>
        toast.add({
          type: "error",
          title: "Can't update the photo",
          description: getApiErrorMessage(uploadError),
        }),
    });
  };

  const previewSource = previewUrl ?? (user.imageUrl || null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        {previewSource ? (
          <span
            aria-hidden="true"
            className="relative size-16 shrink-0 overflow-hidden rounded-full border border-border bg-secondary"
          >
            <Image
              src={previewSource}
              alt=""
              fill
              sizes="64px"
              unoptimized={previewUrl !== null}
              className="object-cover"
            />
          </span>
        ) : (
          <UserAvatar name={user.name} size="lg" />
        )}

        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">
            {previewUrl ? "New photo preview" : "Current photo"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            JPEG or PNG, up to 5 MB.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-image">Choose a photo</Label>
        <Input
          ref={inputRef}
          id="profile-image"
          type="file"
          accept={PROFILE_IMAGE_ACCEPT}
          onChange={(event) => handleFile(event.target.files?.[0])}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "profile-image-error" : undefined}
          className="h-auto min-h-11 py-2"
        />
        {error ? (
          <p
            id="profile-image-error"
            role="alert"
            className="text-sm font-medium text-signal-danger"
          >
            {error}
          </p>
        ) : null}
      </div>

      {selected ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            className="min-h-11 flex-1"
            disabled={upload.isPending}
            onClick={handleUpload}
          >
            {upload.isPending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Uploading
              </>
            ) : (
              <>
                <ImagePlus aria-hidden="true" />
                Upload photo
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={upload.isPending}
            onClick={clearSelection}
          >
            <X aria-hidden="true" />
            Cancel
          </Button>
        </div>
      ) : null}
    </div>
  );
}
