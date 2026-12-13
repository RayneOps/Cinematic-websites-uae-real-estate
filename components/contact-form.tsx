"use client";

import { useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { services } from "@/lib/content";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function ContactForm({ initialService }: { initialService: string }) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [brief, setBrief] = useState("");
  const [feedback, setFeedback] = useState("");

  function prepareBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const service = services.find(({ id }) => id === read("service"));
    const requiredTextFields = ["name", "company", "description"] as const;

    for (const key of requiredTextFields) {
      if (!read(key)) {
        const field = form.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement;
        field.setCustomValidity("Please fill in this field.");
        field.reportValidity();
        return;
      }
    }

    if (!service && read("service") !== "unsure") return;

    setFeedback("Your brief is ready to copy.");
    setBrief([
      "RayneOps project enquiry",
      "",
      `Name: ${read("name")}`,
      `Business email: ${read("email")}`,
      `Company: ${read("company")}`,
      `Service: ${service?.title ?? "I’m not sure yet"}`,
      "",
      "Project description",
      read("description"),
    ].join("\n"));
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(brief);
      setFeedback("Brief copied.");
    } catch {
      setFeedback("Select the brief and copy it manually.");
    }
  }

  return <div className="form-panel">
    <form onSubmit={prepareBrief} onChange={(event) => {
      const field = event.target;
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity("");
      if (brief) {
        setBrief("");
        setFeedback("");
      }
    }}>
      <noscript>Enable JavaScript to prepare an enquiry brief.</noscript>
      <fieldset className="form-grid" disabled={!ready}>
        <label>Full name<input name="name" autoComplete="name" placeholder="Your name" maxLength={100} required /></label>
        <label>Business email<input name="email" type="email" autoComplete="email" placeholder="you@company.com" maxLength={254} required /></label>
        <label>Company<input name="company" autoComplete="organization" placeholder="Company name" maxLength={150} required /></label>
        <label>Service interest<select name="service" defaultValue={initialService} required>
          <option value="" disabled>Select a service</option>
          {services.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          <option value="unsure">I’m not sure yet</option>
        </select></label>
        <label className="form-wide">Project description<textarea name="description" rows={6} placeholder="Tell us about your goals, timing and what you’d like to improve." maxLength={3000} required /></label>
      </fieldset>
      <button className="action action-primary" type="submit" disabled={!ready}>Prepare enquiry <ArrowUpRight size={17} aria-hidden /></button>
    </form>
    <p className="form-feedback" role="status">{feedback}</p>
    {brief && <div className="brief">
      <label>Enquiry brief<textarea readOnly value={brief} rows={9} /></label>
      <button type="button" onClick={copyBrief} className="action action-secondary">Copy brief <Copy size={16} aria-hidden /></button>
    </div>}
  </div>;
}
