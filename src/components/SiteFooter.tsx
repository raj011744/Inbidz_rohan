import Link from "next/link";
import { showDesigner } from "@/lib/features";
import { EnquireLink } from "./EnquireLink";
import { LogoMark } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="relative border-t border-seam bg-obsidian px-5 py-12 md:px-10">
      <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
        <div>
          <p className="flex items-center gap-4 font-title text-2xl md:text-3xl">
            <LogoMark className="h-12 w-auto" />
            Rohan Sharma
          </p>
          <p className="mt-4 text-stone">Contemporary artist. Delhi, working across India.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
          <Link className="link" href="/gallery">Gallery</Link>
          {showDesigner && <Link className="link" href="/design">Design your canvas</Link>}
          <EnquireLink className="link" />
        </nav>
      </div>
      <div className="mt-12 flex items-center gap-4 border-t border-seam pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/inbidz-mark.svg" alt="InBidz" width={62} height={33} />
        <div className="leading-snug">
          <p>InBidz Partner Studio</p>
          <p className="text-sm text-stone">Digital experience in collaboration with InBidz.</p>
        </div>
      </div>
    </footer>
  );
}
