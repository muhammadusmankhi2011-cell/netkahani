"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "./AccountProvider";

/**
 * Someone who is already signed in has no use for the sign-in form: send them on to where they were going.
 * It asks the server again first. A remembered "signed in" can be out of date (the session expired, or
 * was ended elsewhere), and trusting it would bounce between this page and My List forever.
 */
export function RedirectIfSignedIn({ next }: { next: string }) {
  const { status, refresh } = useAccount();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    void refresh().then(() => setChecked(true));
  }, [refresh]);
  useEffect(() => {
    if (checked && status === "signed-in") router.replace(next);
  }, [checked, status, next, router]);
  return null;
}
