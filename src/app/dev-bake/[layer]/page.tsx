import { notFound } from "next/navigation";
import { BAKE_LAYERS } from "@/components/browse/hero/bakeLayers";
import { HeroDefs } from "@/components/browse/hero/HeroDefs";

/**
 * Build tool, not a page: shows one plane of the hero scene on its own so
 * scripts/bake-hero.mjs can photograph it with a see-through background.
 * It only exists while developing (production builds answer 404).
 */
export function generateStaticParams() {
  return BAKE_LAYERS.map(({ name }) => ({ layer: name }));
}

export default async function BakePage({ params }: PageProps<"/dev-bake/[layer]">) {
  if (process.env.NODE_ENV === "production") notFound();
  const { layer } = await params;
  const spec = BAKE_LAYERS.find((l) => l.name === layer);
  if (!spec) notFound();
  const [x, y, w, h] = spec.box;
  return (
    <svg
      data-bake={spec.name}
      viewBox={`${x} ${y} ${w} ${h}`}
      width={w * spec.scale}
      height={h * spec.scale}
      style={{ display: "block", position: "fixed", top: 0, left: 0 }}
    >
      <HeroDefs />
      {spec.node}
    </svg>
  );
}
