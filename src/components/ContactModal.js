"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ContactForm from "@/components/ContactForm";
import { useCopy } from "@/i18n";

const COPY = {
  en: {
    title: "Let's light up your next show.",
    text: "Ready to transform your event? Send us your details and we'll reach out.",
    close: "Close",
  },
  th: {
    title: "ให้เราร่วมสร้างประสบการณ์แสงสำหรับงานครั้งต่อไปของท่าน",
    text: "กรุณากรอกรายละเอียดเบื้องต้นของงาน ทีมงานของเราจะติดต่อกลับเพื่อนำเสนอแนวทางที่เหมาะสม",
    close: "ปิด",
  },
};

export default function ContactModal({ isOpen, onClose }) {
  const t = useCopy(COPY);
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 px-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg"
          >
            <div className="relative overflow-hidden border border-white/15 bg-black/95 p-8 backdrop-blur-xl">
              <button
                onClick={onClose}
                aria-label={t.close}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
                <span className="size-1.5 rotate-45 bg-brand-cyan shadow-[0_0_10px_#46C7DE]" />
                Contact
              </div>
              <div className="mt-4 text-3xl font-medium tracking-tight text-white">
                {t.title}
              </div>
              <p className="mt-3 text-sm text-white/60">
                {t.text}
              </p>

              <ContactForm />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
