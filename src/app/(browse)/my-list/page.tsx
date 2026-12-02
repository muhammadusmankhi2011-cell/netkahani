import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/browse/ComingSoonPage";

export const metadata: Metadata = { title: "My List", description: "Saving trailers to My List arrives with accounts." };

export default function MyListPage() {
  return <ComingSoonPage ticket="Opens soon" title="My List is coming soon" description="Accounts and saved trailers are the next chapter for NetKahani." />;
}
