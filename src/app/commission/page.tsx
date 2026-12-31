import type { Metadata } from "next";
import { Suspense } from "react";
import { CommissionForm } from "@/components/CommissionForm";

export const metadata: Metadata = {
  title: "Commission",
  description: "Commission a painting, mural, 3D relief, sculpture or installation from Rohan Sharma.",
};

export default function Page() {
  return (
    <div className="grid gap-12 px-5 pb-28 pt-28 md:px-10 md:pt-36 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
      <div className="lg:sticky lg:top-36 lg:self-start">
        <h1 className="text-[clamp(2.4rem,5vw,4.5rem)]">Commission a work</h1>
        <p className="mt-6 max-w-md text-lg text-stone">
          Tell Rohan about the space, the size and the idea. He is based in Delhi and works across India.
        </p>
      </div>
      <Suspense>
        <CommissionForm />
      </Suspense>
    </div>
  );
}
