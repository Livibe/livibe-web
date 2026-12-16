"use client";

import { useState } from "react";
import { useCopy } from "@/i18n";

const COPY = {
  en: {
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    organization: "Organization",
    note: "Tell us about your event",
    submit: "Send brief",
    opening: "Opening your email client...",
  },
  th: {
    firstName: "ชื่อ",
    lastName: "นามสกุล",
    email: "อีเมล",
    organization: "บริษัทหรือองค์กร",
    note: "รายละเอียดงาน เช่น ประเภทงาน วันที่จัด และจำนวนผู้ชมโดยประมาณ",
    submit: "ส่งข้อมูล",
    opening: "ระบบกำลังเปิดโปรแกรมอีเมลของท่าน...",
  },
};

export default function ContactForm() {
  const t = useCopy(COPY);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    organization: "",
    note: "",
  });
  const [status, setStatus] = useState("idle"); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const fullName = `${formData.firstName} ${formData.lastName}`.trim();
    const subject = `Contact from Livibe Website: ${fullName}`;
    const body = `Name: ${fullName}
Email: ${formData.email}
Organization: ${formData.organization}

Note:
${formData.note}`;

    const mailtoLink = `mailto:japan@livibe.co?cc=muan@livibe.co,kla@livibe.co&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    window.location.href = mailtoLink;
    
    // Optional: Reset form or show a message that email client is opening
    setStatus("success");
    setFormData({ firstName: "", lastName: "", email: "", organization: "", note: "" });
  };

  return (
    <div className="mt-6">
      <form onSubmit={handleSubmit}>
        <div className="grid gap-3">
          <div className="flex gap-3">
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder={t.firstName}
              required
              className="w-1/2 border border-white/10 bg-white/[0.03] px-4 py-3 text-white placeholder-white/35 outline-hidden transition-colors focus:border-brand-cyan/60 focus:bg-white/[0.05]"
            />
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder={t.lastName}
              required
              className="w-1/2 border border-white/10 bg-white/[0.03] px-4 py-3 text-white placeholder-white/35 outline-hidden transition-colors focus:border-brand-cyan/60 focus:bg-white/[0.05]"
            />
          </div>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={t.email}
            required
            className="w-full border border-white/10 bg-white/[0.03] px-4 py-3 text-white placeholder-white/35 outline-hidden transition-colors focus:border-brand-cyan/60 focus:bg-white/[0.05]"
          />
          <input
            type="text"
            name="organization"
            value={formData.organization}
            onChange={handleChange}
            placeholder={t.organization}
            className="w-full border border-white/10 bg-white/[0.03] px-4 py-3 text-white placeholder-white/35 outline-hidden transition-colors focus:border-brand-cyan/60 focus:bg-white/[0.05]"
          />
          <textarea
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder={t.note}
            rows={4}
            className="w-full border border-white/10 bg-white/[0.03] px-4 py-3 text-white placeholder-white/35 outline-hidden transition-colors focus:border-brand-cyan/60 focus:bg-white/[0.05]"
          />
          <div className="pt-2">
            <button
              type="submit"
              className="w-full rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/85"
            >
              {t.submit}
            </button>
          </div>
          {status === "success" && (
            <p className="text-center font-mono text-[11px] uppercase tracking-[0.18em] text-brand-green">
              {t.opening}
            </p>
          )}
          {status === "error" && (
            <p className="text-center text-sm text-red-400">{errorMessage}</p>
          )}
        </div>
      </form>
    </div>
  );
}
