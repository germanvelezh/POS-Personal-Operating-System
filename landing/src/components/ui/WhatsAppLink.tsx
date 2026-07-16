"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/content/site-config";

type Props = {
  message: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
};

// The phone number is assembled client-side from parts so it never appears
// pre-built in the served HTML (basic bot obfuscation). Before hydration the
// link points to the contact section, which degrades gracefully without JS.
export function WhatsAppLink({ message, className, children, ariaLabel }: Props) {
  const [href, setHref] = useState("#contact");

  useEffect(() => {
    const number = siteConfig.whatsappParts.join("");
    setHref(`https://wa.me/${number}?text=${encodeURIComponent(message)}`);
  }, [message]);

  const external = href.startsWith("https");

  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
