import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./PageHeader";

/**
 * Shared screen for account features that are intentionally not built yet
 * (Sign in, My List). The rooftops scene, a plain line about what is coming,
 * and a way back to browsing.
 */
export function ComingSoonPage({ title, description }: { title: string; description: string }) {
  return (
    <PageHeader scene="rooftop-kites" title={title} description={description}>
      <Button asChild variant="secondary">
        <Link href="/">Browse trailers</Link>
      </Button>
    </PageHeader>
  );
}
