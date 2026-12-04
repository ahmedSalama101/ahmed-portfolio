"use client";

import { FormEvent, useState } from "react";

type FieldErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;
type Status = "idle" | "sending" | "sent" | "error";

// API_BASE is empty when the site and API share an origin (Docker, local dev).
// In static hosting (GitHub Pages) set NEXT_PUBLIC_API_BASE to a hosted API,
// or leave NEXT_PUBLIC_STATIC_MODE=true to show a mailto fallback instead.
const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";
// Public Web3Forms access key. It can only deliver to the owner's inbox.
// Web3Forms blocks server-to-server calls on its free plan, so the browser sends it.
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "4a4be7c5-dc3f-4fbe-9bfc-93ea2ecc273f";
const NO_API = process.env.NEXT_PUBLIC_STATIC_MODE === "true" && !API_BASE;

export default function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");

  if (NO_API) {
    return (
      <div className="form">
        <p className="notice">
          This is the static demo, so the form is switched off. Email me directly and I will reply.
        </p>
        <a className="btn btn-primary" href={`mailto:${email}`}>
          Email {email}
        </a>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setErrors({});
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        // Validated by the API. Now deliver it to the owner's inbox.
        if (!String(data.website ?? "").trim()) {
          const mail = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              access_key: WEB3FORMS_KEY,
              from_name: "Portfolio contact form",
              name: data.name,
              email: data.email,
              replyto: data.email,
              subject: `[Portfolio] ${String(data.subject ?? "").trim() || "New message"} (from ${data.name})`,
              message: data.message,
            }),
          });
          const mailBody = await mail.json().catch(() => ({}));
          if (!mail.ok || mailBody.success === false) {
            throw new Error("Your message could not be delivered. Please email me directly.");
          }
        }
        setStatus("sent");
        setNotice(body.message ?? "Thanks, your message was sent.");
        form.reset();
        return;
      }
      if (res.status === 422 && Array.isArray(body.fields)) {
        const next: FieldErrors = {};
        for (const f of body.fields) next[f.field as keyof FieldErrors] = f.message;
        setErrors(next);
        setStatus("idle");
        return;
      }
      throw new Error(body.message ?? "Something went wrong.");
    } catch (err) {
      setStatus("error");
      setNotice(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <label>
          Name
          <input name="name" autoComplete="name" required maxLength={100} aria-invalid={!!errors.name} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required aria-invalid={!!errors.email} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>
      </div>
      <label>
        <span>
          Subject <span className="optional">(optional)</span>
        </span>
        <input name="subject" maxLength={150} aria-invalid={!!errors.subject} />
        {errors.subject && <span className="field-error">{errors.subject}</span>}
      </label>
      <label>
        Message
        <textarea name="message" rows={5} required maxLength={5000} aria-invalid={!!errors.message} />
        {errors.message && <span className="field-error">{errors.message}</span>}
      </label>
      {/* Honeypot: hidden from people, tempting for bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send message"}
      </button>
      <p className={`notice ${status === "sent" ? "ok" : status === "error" ? "bad" : ""}`} role="status" aria-live="polite">
        {notice}
      </p>
    </form>
  );
}
