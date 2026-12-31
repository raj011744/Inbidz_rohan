import { sizeText, type Artwork } from "@/data/artworks";
import { artworkUrl } from "@/lib/enquiry";

/** Opens a WhatsApp chat with Inbidz that already names the artwork, its medium and its size. */
export function EnquireLink({ work, className }: { work: Artwork; className: string }) {
  return (
    <a
      href={artworkUrl(work.title, `${work.medium}, ${sizeText(work).toLowerCase()}`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Enquire about ${work.title} on WhatsApp`}
      className={className}
    >
      Enquire on WhatsApp
    </a>
  );
}
