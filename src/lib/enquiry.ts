export const enquiryCategories = [
  "Custom paintings",
  "Wall murals",
  "Commercial murals",
  "3D relief",
  "Sculptures",
  "Neon and mixed media",
  "Custom installations",
  "Other commissions",
] as const;

export const mediums = ["Oil", "Acrylic", "Neon", "Mixed media", "Plaster or POP", "Fibreglass", "Not sure yet"] as const;

export type Enquiry = {
  name: string;
  phone: string;
  email: string;
  city: string;
  category: string;
  dimensions: string;
  medium: string;
  description: string;
  references: string;
  design: string;
};

export const limits: Record<keyof Enquiry, number> = {
  name: 100,
  phone: 30,
  email: 200,
  city: 100,
  category: 60,
  dimensions: 200,
  medium: 60,
  description: 1500,
  references: 500,
  design: 800,
};

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export function parseEnquiry(input: unknown): Enquiry {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(limits).map((k) => [k, typeof src[k] === "string" ? (src[k] as string).trim() : ""]),
  ) as Enquiry;
}

export function validateEnquiry(e: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!e.name) errors.name = "Enter your name.";
  const phoneDigits = e.phone.replace(/\D/g, "").length;
  if (phoneDigits < 8 || phoneDigits > 15) errors.phone = "Enter a phone or WhatsApp number with 8 to 15 digits.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)) errors.email = "Enter an email address like name@example.com.";
  if (!e.city) errors.city = "Enter the city where the work will go.";
  if (!(enquiryCategories as readonly string[]).includes(e.category)) errors.category = "Choose a project category.";
  if (e.description.length < 10) errors.description = "Describe the project in at least 10 characters.";
  for (const k of Object.keys(limits) as (keyof Enquiry)[])
    if (e[k].length > limits[k]) errors[k] = `Keep this under ${limits[k]} characters.`;
  return errors;
}

/** Inbidz's WhatsApp number, which receives Rohan's enquiries. International format, digits only. */
export const WHATSAPP_NUMBER = "918376060537";

const chat = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

/** A WhatsApp chat about one artwork, for the Enquire buttons. */
export const artworkUrl = (title: string, details: string) =>
  chat(`Hello Inbidz, I'd like to enquire about "${title}" by Rohan Sharma.\n${details}`);

/** A WhatsApp chat with the enquiry already written. The visitor still has to press send. */
export function whatsappUrl(e: Enquiry) {
  const rows: [string, string][] = [
    ["Name", e.name],
    ["Phone / WhatsApp", e.phone],
    ["Email", e.email],
    ["City", e.city],
    ["Category", e.category],
    ["Dimensions", e.dimensions],
    ["Medium", e.medium],
  ];
  const blocks = [
    "Hello Inbidz, I'd like to commission work from Rohan Sharma.",
    rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n"),
    `Project:\n${e.description}`,
    e.design && `Design Your Canvas:\n${e.design}`,
    e.references && `Reference links:\n${e.references}`,
  ];
  return chat(blocks.filter(Boolean).join("\n\n"));
}
