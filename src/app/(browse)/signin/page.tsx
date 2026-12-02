import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/browse/ComingSoonPage";

export const metadata: Metadata = { title: "Sign in", description: "Accounts are not connected yet; every trailer can be browsed without one." };

export default function SignInPage() {
  return <ComingSoonPage ticket="Opens soon" title="Sign in is coming soon" description="Account features are not connected yet. You can still browse every trailer without an account." />;
}
