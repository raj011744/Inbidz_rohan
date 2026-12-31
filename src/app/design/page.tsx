import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Designer } from "@/components/design/Designer";
import { showDesigner } from "@/lib/features";

export const metadata: Metadata = {
  title: "Design your canvas",
  description: "Set your wall's real size, place artwork or your own image, and walk around it in 3D.",
};

export default function Page() {
  if (!showDesigner) notFound();
  return <Designer />;
}
