import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ComponentGallery } from "@/components/game/foundation/component-gallery";

export const metadata: Metadata = {
  title: "Galeri Komponen",
  description: "Pratinjau komponen dan variasi dari 48 bab Logiko.",
};

export default function ComponentGalleryPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ComponentGallery />;
}
