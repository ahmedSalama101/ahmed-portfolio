"use client";

import { FormEvent, useState } from "react";

type FieldErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;
type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setErrors({});
    setNotice("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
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
