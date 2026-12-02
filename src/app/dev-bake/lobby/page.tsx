import { notFound } from "next/navigation";
import { LobbyDecor } from "@/components/browse/story/LobbyDecor";

/** Build tool, not a page: the lobby's walls, floor and curtains, photographed once by scripts/frames.mjs. */
export default function LobbyBakePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div data-bake-stage className="fixed inset-0 z-[200] bg-midnight">
      <LobbyDecor />
    </div>
  );
}
