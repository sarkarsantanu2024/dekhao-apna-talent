import { PageHero } from "@/components/common/page-hero";
import { GalleryView } from "./gallery-view";

export const metadata = { title: "Gallery — Past Events" };

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title={<>Moments full of <span className="text-gradient">smiles & sparkle!</span></>}
        subtitle="Real moments from the 2026 final round in Kolkata — dance, song, mental math, other talents and awards."
      />
      <GalleryView />
    </>
  );
}
