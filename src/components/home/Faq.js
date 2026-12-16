"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Section, SectionHeader, reveal } from "@/components/ui";
import { faq } from "@/data/faq";
import { useCopy, useLocale } from "@/i18n";

const COPY = {
  en: { title: "Questions,", muted: "answered." },
  th: { title: "คำถามที่พบบ่อย", muted: "พร้อมคำตอบ" },
};

export default function Faq() {
  const [open, setOpen] = useState(0);
  const t = useCopy(COPY);
  const items = faq[useLocale()];

  return (
    <Section id="faq" className="border-t border-white/10">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeader eyebrow="FAQ" title={t.title} muted={t.muted} />
        </div>
        <motion.dl variants={reveal} className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <dt>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-5 py-6 text-left"
                  >
                    <span className="font-mono text-[10px] text-white/35">
                      Q-{String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`flex-1 text-lg transition-colors ${isOpen ? "text-white" : "text-white/70 hover:text-white"}`}>
                      {item.q}
                    </span>
                    <span
                      className={`text-xl text-white/50 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                    >
                      +
                    </span>
                  </button>
                </dt>
                <dd
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-6 pl-11 leading-relaxed text-white/60">{item.a}</p>
                  </div>
                </dd>
              </div>
            );
          })}
        </motion.dl>
      </div>
    </Section>
  );
}
