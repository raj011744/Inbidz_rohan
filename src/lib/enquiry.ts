/** Inbidz's WhatsApp number, which receives Rohan's enquiries. International format, digits only. */
export const WHATSAPP_NUMBER = "918376060537";

/** A WhatsApp chat with a default message already written. The visitor still has to press send. */
export const enquiryUrl = (about = "a commission", details = "") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello Inbidz, I'd like to enquire about ${about} by Rohan Sharma.${details && `\n${details}`}`)}`;
