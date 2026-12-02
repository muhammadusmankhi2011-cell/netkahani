"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "./AccountProvider";

/** Someone who is already signed in has no use for the sign-in form: send them on to where they were going. */
export function RedirectIfSignedIn({ next }: { next: string }) {
  const { status } = useAccount();
  const router = useRouter();
  useEffect(() => {
    if (status === "signed-in") router.replace(next);
  }, [status, next, router]);
  return null;
}
