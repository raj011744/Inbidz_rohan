import type { ReactNode } from "react";
import { sizeText, type Artwork } from "@/data/artworks";
import { enquiryUrl } from "@/lib/enquiry";

type Props = { work?: Artwork; about?: string; className?: string; children?: ReactNode };

/** Opens a WhatsApp chat with Inbidz. The message names the artwork with its medium and size, or whatever `about` says. */
export function EnquireLink({ work, about, className, children = "Enquire on WhatsApp" }: Props) {
  return (
    <a
      href={work ? enquiryUrl(`"${work.title}"`, `${work.medium}, ${sizeText(work).toLowerCase()}`) : enquiryUrl(about)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={work && `Enquire on WhatsApp about ${work.title}`}
      className={className}
    >
      {children}
    </a>
  );
}
