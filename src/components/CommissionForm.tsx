"use client";

import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { enquiryCategories, limits, mediums, parseEnquiry, validateEnquiry, whatsappUrl, type Enquiry, type EnquiryErrors } from "@/lib/enquiry";
import { useHandoff } from "@/lib/handoff";

function Field({
  name,
  label,
  optional,
  hint,
  error,
  wide,
  children,
}: {
  name: keyof Enquiry;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: (p: { id: string; name: string; className: string; maxLength: number; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const note = error || hint;
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label htmlFor={name} className="mb-2 block">
        {label} {optional && <span className="text-stone">(optional)</span>}
      </label>
      {children({
        id: name,
        name,
        className: "field",
        maxLength: limits[name],
        "aria-invalid": !!error,
        "aria-describedby": note ? `${name}-note` : undefined,
      })}
      {note && <p id={`${name}-note`} className={`mt-2 text-[0.95rem] ${error ? "text-copper" : "text-stone"}`}>{note}</p>}
    </div>
  );
}

export function CommissionForm() {
  const params = useSearchParams();
  const { design, set } = useHandoff();
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [link, setLink] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const category = enquiryCategories.find((c) => c === params.get("category")) ?? "";
  const artwork = params.get("artwork")?.slice(0, 120);

  useEffect(() => {
    done.current?.focus();
  }, [link]);

  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const enquiry = { ...parseEnquiry(Object.fromEntries(new FormData(form))), design: design?.summary ?? "" };
    const found = validateEnquiry(enquiry);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    const url = whatsappUrl(enquiry);
    window.open(url, "_blank", "noopener,noreferrer");
    setLink(url);
  };

  const preview = design?.preview && (
    <div className="mt-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={design.preview} alt="Preview of your design" className="w-full" />
      <a href={design.preview} download="design-your-canvas.jpg" className="link mt-3 inline-block">Save this picture</a>
    </div>
  );

  return (
    <div>
      {link && (
        <motion.div
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="bg-ivory p-7 text-obsidian md:p-12"
        >
          <h2 ref={done} tabIndex={-1} className="scroll-mt-32 text-4xl outline-none md:text-5xl">Press send in WhatsApp.</h2>
          <p className="mt-5 max-w-prose text-lg">
            Your enquiry is written and waiting in a chat with Inbidz, Rohan&rsquo;s partner. It reaches them once you press send.
          </p>
          <p className="mt-4 max-w-prose">You can add photos of the space{design?.preview ? ", reference images and your design picture" : " and reference images"} in the same chat.</p>
          {preview}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={link} target="_blank" rel="noopener noreferrer" className="btn border-obsidian bg-obsidian text-ivory">Open WhatsApp again</a>
            <button type="button" className="btn border-obsidian/40 text-obsidian" onClick={() => setLink("")}>Edit my answers</button>
          </div>
        </motion.div>
      )}
      {/* Stays mounted while hidden so the answers are kept for editing. */}
      <form noValidate onSubmit={submit} className={link ? "hidden" : ""}>
          {design && (
            <div className="mb-10 border border-seam bg-basalt p-5 md:p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-2xl">Your design</h2>
                <button type="button" className="link" onClick={() => set(null)}>Remove</button>
              </div>
              <p className="mt-3 whitespace-pre-line text-stone">{design.summary}</p>
              {preview}
              <p className="mt-3 text-[0.95rem] text-stone">
                These details go into your message. Save the picture to add it in the WhatsApp chat.
              </p>
            </div>
          )}
          <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
            <Field name="name" label="Name" error={errors.name}>{(p) => <input {...p} autoComplete="name" />}</Field>
            <Field name="phone" label="Phone or WhatsApp" error={errors.phone}>{(p) => <input {...p} type="tel" autoComplete="tel" />}</Field>
            <Field name="email" label="Email" error={errors.email}>{(p) => <input {...p} type="email" autoComplete="email" />}</Field>
            <Field name="city" label="City" error={errors.city}>{(p) => <input {...p} autoComplete="address-level2" />}</Field>
            <Field name="category" label="Project category" error={errors.category}>
              {({ maxLength: _, ...p }) => (
                <select {...p} defaultValue={category}>
                  <option value="" disabled>Choose a category</option>
                  {enquiryCategories.map((c) => <option key={c}>{c}</option>)}
                </select>
              )}
            </Field>
            <Field name="medium" label="Medium preference" optional error={errors.medium}>
              {({ maxLength: _, ...p }) => (
                <select {...p} defaultValue="Not sure yet">
                  {mediums.map((m) => <option key={m}>{m}</option>)}
                </select>
              )}
            </Field>
            <Field wide name="dimensions" label="Dimensions" optional hint="Width and height, in any unit. A rough size is fine." error={errors.dimensions}>
              {(p) => <input {...p} key={design?.dimensions} defaultValue={design?.dimensions} />}
            </Field>
            <Field wide name="description" label="About the project" hint="The place, the idea, and when you need it." error={errors.description}>
              {(p) => <textarea {...p} rows={6} defaultValue={artwork ? `I'm interested in work like "${artwork}". ` : ""} />}
            </Field>
            <Field
              wide name="references" label="Links to reference images" optional error={errors.references}
              hint="Google Drive, Pinterest or Instagram links. You can also add image files in the WhatsApp chat."
            >
              {(p) => <textarea {...p} rows={2} />}
            </Field>
          </div>
          <button type="submit" className="btn btn-solid mt-9 w-full md:w-auto md:min-w-64">Continue on WhatsApp</button>
          <p className="mt-4 max-w-prose text-[0.95rem] text-stone">
            This opens a chat with Inbidz, who handle enquiries for Rohan. Nothing is sent until you press send there.
          </p>
      </form>
    </div>
  );
}
