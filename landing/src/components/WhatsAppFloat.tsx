"use client";

import { AnimatePresence, motion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { WhatsAppLink } from "./ui/WhatsAppLink";

// Discreet floating WhatsApp button: navy (never WhatsApp green),
// appears only after the first real scroll.
export function WhatsAppFloat({ message }: { message: string }) {
  const t = useTranslations("common");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="dark-section fixed bottom-5 right-5 z-40"
        >
          <WhatsAppLink
            message={message}
            ariaLabel={t("whatsappAria")}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/20 bg-navy text-bone shadow-[0_10px_30px_-10px_rgba(7,27,48,0.55)] transition-colors hover:bg-blue"
          >
            <MessageCircle size={20} strokeWidth={1.5} aria-hidden />
          </WhatsAppLink>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
