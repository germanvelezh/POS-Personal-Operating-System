"use client";

import { Calendar, Github, Linkedin, Mail, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { isCalendlyConfigured, siteConfig } from "@/content/site-config";
import type { SiteContent } from "@/content/types";
import { cn } from "@/lib/cn";
import { btn, container } from "@/lib/styles";
import { Reveal } from "../ui/Reveal";
import { WhatsAppLink } from "../ui/WhatsAppLink";

export function Contact({ content }: { content: SiteContent["contact"] }) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="dark-section bg-navy py-28 sm:py-36"
    >
      <div className={cn(container, "flex flex-col items-center text-center")}>
        <Reveal>
          <p className="font-mono text-[13px] tracking-wide text-terracotta">
            ~/{content.eyebrow}
          </p>
          <h2
            id="contact-title"
            className="mx-auto mt-4 max-w-2xl font-display text-[clamp(2rem,5vw,3.3rem)] font-semibold leading-tight tracking-[-0.01em] text-bone"
          >
            {content.title}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-bone/70">
            {content.body}
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <WhatsAppLink
              message={content.whatsappMessage}
              className={cn(btn.primary, "px-7 py-3.5")}
            >
              <MessageCircle size={17} strokeWidth={1.5} aria-hidden />
              {content.whatsappLabel}
            </WhatsAppLink>
            {isCalendlyConfigured ? (
              <a
                href={siteConfig.calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(btn.outlineDark, "px-7 py-3.5")}
              >
                <Calendar size={16} strokeWidth={1.5} aria-hidden />
                {content.calendlyLabel}
              </a>
            ) : null}
          </div>
        </Reveal>

        <Reveal delay={0.25}>
          <ul className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <li>
              <ObfuscatedEmail label={content.emailLabel} />
            </li>
            <li>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-bone/65 transition-colors hover:text-bone"
              >
                <Linkedin size={15} strokeWidth={1.5} aria-hidden />
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-bone/65 transition-colors hover:text-bone"
              >
                <Github size={15} strokeWidth={1.5} aria-hidden />
                GitHub
              </a>
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

// The address is assembled after mount so it never ships pre-built in the HTML.
function ObfuscatedEmail({ label }: { label: string }) {
  const [href, setHref] = useState<string>();

  useEffect(() => {
    const [user, domain] = siteConfig.emailParts;
    setHref(`mailto:${user}@${domain}`);
  }, []);

  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 text-sm text-bone/65 transition-colors hover:text-bone"
    >
      <Mail size={15} strokeWidth={1.5} aria-hidden />
      {label}
    </a>
  );
}
