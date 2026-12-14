"use client";

import { type CredentialResponse, GoogleLogin } from "@react-oauth/google";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useGoogleLogin } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

/**
 * Google Identity Services renders its own button, so the width is measured
 * from the container instead of hardcoded to keep mobile at 375 px intact.
 */
function GoogleLoginButton({ nextPath }: { nextPath?: string | null }) {
  const googleLogin = useGoogleLogin(nextPath);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const measure = () => {
      const next = Math.min(400, Math.max(240, Math.floor(node.clientWidth)));
      setWidth(next);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  // Missing client id must not crash the page; explain what is needed instead.
  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="flex flex-col gap-2">
        <Button type="button" variant="outline" size="lg" disabled>
          Continue with Google
        </Button>
        <p className="text-sm text-muted-foreground">
          Google sign-in is off until NEXT_PUBLIC_GOOGLE_CLIENT_ID is set.
        </p>
      </div>
    );
  }

  const handleSuccess = (response: CredentialResponse) => {
    if (!response.credential) {
      toast.add({
        type: "error",
        title: "Google sign-in failed",
        description: "Google did not return an identity token. Try again.",
      });
      return;
    }

    googleLogin.mutate(
      { idToken: response.credential },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Signed in with Google",
            description: "Your session is ready.",
          });
        },
        onError: (error) => {
          toast.add({
            type: "error",
            title: "Can't sign in with Google",
            description: getApiErrorMessage(error),
          });
        },
      },
    );
  };

  return (
    <div
      ref={containerRef}
      aria-busy={googleLogin.isPending}
      className={
        googleLogin.isPending
          ? "pointer-events-none w-full opacity-60"
          : "w-full"
      }
    >
      <GoogleLogin
        width={width}
        theme="outline"
        size="large"
        shape="rectangular"
        text="continue_with"
        logo_alignment="left"
        onSuccess={handleSuccess}
        onError={() => {
          toast.add({
            type: "error",
            title: "Google sign-in failed",
            description: "Google could not start sign-in. Try again.",
          });
        }}
      />
    </div>
  );
}

export { GoogleLoginButton };
