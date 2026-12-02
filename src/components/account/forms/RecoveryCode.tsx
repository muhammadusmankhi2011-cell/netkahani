"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CopyIcon, DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Shown once after creating an account (or resetting a password). There is no email to fall back on,
 * so this code is the only way back in if the password is forgotten.
 */
export function RecoveryCode({ code, next }: { code: string; next: string }) {
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [note, setNote] = useState("");
  useEffect(() => headingRef.current?.focus(), []);
  // The code cannot be shown again, so the browser asks before a reload or a closed tab throws it away.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setNote("Copied.");
    } catch {
      setNote("Could not copy. Select the code and copy it by hand.");
    }
  };

  const download = () => {
    const file = new Blob([`NetKahani recovery code\n\n${code}\n\nUse it on the "Forgot password" page. It works once; you then get a new one.\n`], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "netkahani-recovery-code.txt";
    link.click();
    // Freed a moment later: some browsers cancel the download if it is freed at once.
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    setNote("Saved to your downloads folder.");
  };

  return (
    <div className="grid animate-rise gap-4">
      <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold text-ink outline-none">Save your recovery code</h2>
      <p className="text-sm leading-relaxed text-pretty text-ink/85">
        NetKahani sends no email. If you forget your password, this code is the only way back in. <strong className="font-semibold text-ink">It is shown only now.</strong>
      </p>
      <p data-testid="recovery-code" translate="no" className="nk-field rounded-sm px-3 py-4 text-center font-mono text-base tracking-[0.08em] break-all text-ink select-all sm:text-lg">
        {code}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="secondary" size="sm" onClick={() => void copy()}><CopyIcon aria-hidden="true" className="size-4" />Copy</Button>
        <Button type="button" variant="secondary" size="sm" onClick={download}><DownloadIcon aria-hidden="true" className="size-4" />Download</Button>
      </div>
      <p role="status" className="min-h-5 text-sm text-ink-muted">{note}</p>
      <Button type="button" className="w-full" onClick={() => router.push(next)}>I have saved it, continue</Button>
    </div>
  );
}
