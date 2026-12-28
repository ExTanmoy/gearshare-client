"use client";

import { FormEvent, useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill out your name, email, and message.");
      return;
    }
    setSubmitted(true);
    toast.success("Thanks for reaching out! Our team will reply shortly.");
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  return (
    <div className="bg-paper pb-24">
      <section className="bg-forest py-16 text-white sm:py-22">
        <div className="container-shell">
          <p className="eyebrow text-lime">Get in touch</p>
          <h1 className="mt-3 max-w-2xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.065em] sm:text-6xl">
            We&apos;re here to <span className="text-lime">help.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/65">
            Questions about an order, owner verification, listing moderation, or
            platform policies? Send us a message anytime.
          </p>
        </div>
      </section>

      <section className="container-shell grid gap-10 pt-14 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-5">
          <div className="rounded-3xl border border-ink/10 bg-white p-7">
            <p className="eyebrow text-olive">Contact details</p>
            <h2 className="mt-3 font-heading text-2xl font-extrabold">
              Reach GearShare directly
            </h2>
            <div className="mt-7 space-y-5 text-sm">
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lime/40 text-forest">
                  <Mail size={19} />
                </span>
                <div>
                  <p className="font-bold text-ink">Email</p>
                  <p className="mt-0.5 text-muted-foreground">
                    support@gearshare.marketplace
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lime/40 text-forest">
                  <Phone size={19} />
                </span>
                <div>
                  <p className="font-bold text-ink">Phone</p>
                  <p className="mt-0.5 text-muted-foreground">+880 1700-000000</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lime/40 text-forest">
                  <MapPin size={19} />
                </span>
                <div>
                  <p className="font-bold text-ink">Office</p>
                  <p className="mt-0.5 text-muted-foreground">
                    House 14, Road 11, Banani, Dhaka 1213, Bangladesh
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-sand p-7">
            <p className="text-xs font-extrabold uppercase tracking-widest text-olive">
              Support hours
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Sunday – Thursday: 9:00 AM – 7:00 PM (BST)
              <br />
              Friday – Saturday: Email support only
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-ink/10 bg-white p-7 sm:p-9"
        >
          <p className="eyebrow text-olive">Send a message</p>
          <h2 className="font-heading text-2xl font-extrabold">
            How can we help you?
          </h2>
          {submitted && (
            <div className="rounded-2xl border border-olive/20 bg-lime/25 px-4 py-3 text-xs font-semibold text-forest">
              Your message has been received. We typically respond within 1 business day.
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-label">
              Your name
              <input
                className="form-control"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
              />
            </label>
            <label className="form-label">
              Email address
              <input
                className="form-control"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
          </div>
          <label className="form-label">
            Subject
            <input
              className="form-control"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Order inquiry, verification, feedback…"
            />
          </label>
          <label className="form-label">
            Message
            <textarea
              className="form-control min-h-36"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details so we can help quickly…"
            />
          </label>
          <Button type="submit" className="btn-dark h-12 w-full rounded-xl">
            <Send size={15} /> Send message
          </Button>
        </form>
      </section>
    </div>
  );
}
