import { PageHero } from "@/components/common/page-hero";
import { GalleryView } from "./gallery-view";

export const metadata = {
  title: "Gallery — Past Events",
  description: "Photos from the 2026 Dekhao Apna Talent final round in Kolkata — dance, song, mental math, other talents and the awards ceremony.",
  openGraph: {
    title: "Gallery — Past Events · Dekhao Apna Talent",
    description: "Photos from the 2026 Dekhao Apna Talent final round in Kolkata — dance, song, mental math, other talents and the awards ceremony.",
  },
};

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
