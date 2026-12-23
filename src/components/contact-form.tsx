"use client";

import { useState, type FormEvent } from "react";
import { contactEnquiry, whatsappLink } from "@/lib/links";
import { buttonClass } from "./button";
import { WhatsAppIcon } from "./icons";
import type { Shop } from "./product-card";

export function ContactForm({ shop, email, interests }: { shop: Shop; email: string; interests: string[] }) {
  const [sentTo, setSentTo] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "");
    const message = contactEnquiry(shop.name, {
      name: field("name"),
      phone: field("phone"),
      interest: field("interest"),
      message: field("message"),
    });
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (button?.value === "email") {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent("Website enquiry")}&body=${encodeURIComponent(message)}`;
      return;
    }
    const link = whatsappLink(shop.whatsappNumber, message);
    setSentTo(link);
    window.open(link, "_blank", "noopener");
  }

  const label = "mb-1.5 block font-medium text-navy-900";
  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="name" className={label}>
          Your name
        </label>
        <input id="name" name="name" required pattern=".*\S.*" title="Please enter your name" autoComplete="name" maxLength={80} className="field" />
      </div>
      <div>
        <label htmlFor="phone" className={label}>
          Phone number <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          pattern="[+]?[0-9 \-]{10,16}"
          title="Enter a phone number with at least 10 digits"
          className="field"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="interest" className={label}>
          What are you looking for?
        </label>
        <select id="interest" name="interest" className="field" defaultValue="">
          <option value="">Something else</option>
          {interests.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className={label}>
          Your message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          maxLength={1000}
          placeholder="For example: a fridge for a family of four, with a budget in mind"
          className="field"
        />
      </div>
      <div className="sm:col-span-2">
        <div className="flex flex-wrap gap-3">
          <button type="submit" value="whatsapp" className={buttonClass("chat")}>
            <WhatsAppIcon />
            Send on WhatsApp
          </button>
          {email && (
            <button type="submit" value="email" className={buttonClass("outline")}>
              Send by email
            </button>
          )}
        </div>
        <p className="mt-3 text-sm text-muted">Your message opens ready to send. This website does not store it.</p>
        <p role="status" className="mt-2 font-medium text-navy-900">
          {sentTo && (
            <>
              WhatsApp should now be open. Press send there to reach us.{" "}
              <a href={sentTo} target="_blank" rel="noopener noreferrer" className="text-electric-700 underline">
                Open it again
              </a>
            </>
          )}
        </p>
      </div>
    </form>
  );
}
