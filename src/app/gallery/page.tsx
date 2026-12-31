import type { Metadata } from "next";
import { Gallery } from "@/components/gallery/Gallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Walk through canvas paintings, monumental murals, 3D relief, sculpture and commercial projects by Rohan Sharma.",
};

export default function Page() {
  return <Gallery />;
}
