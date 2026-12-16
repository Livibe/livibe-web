// Frequently asked questions: shown on the home page and published as
// FAQPage structured data. Keep answers factual and in sync with the site.
const en = [
  {
    q: "What is a Livibe LED wristband?",
    a: "A wearable light given to every member of the audience. Livibe LED wristbands light up in sync with the show, with millions of colors, waves, symbols and grouping effects, turning the whole crowd into a living light show.",
  },
  {
    q: "How are the wristbands controlled?",
    a: "Wirelessly, by infrared. Lighting designers build cues on the Livibe Console, which works alongside GrandMA. Livibe IR moving heads and washers then broadcast each cue across the venue, and can target specific zones of the crowd.",
  },
  {
    q: "Which LED devices do you offer?",
    a: "The 2-LED wristband, the ultra-bright 8-LED wristband, a handheld LED Stick and LED Venue systems that synchronize house lights with audience wearables.",
  },
  {
    q: "Do you offer LED wristband rental for events?",
    a: "Yes. We provide LED wristband rental and full event lighting solutions, from hardware and signal coverage to effect programming on the day of the show.",
  },
  {
    q: "What kinds of events do you work with?",
    a: "Concerts, festivals, corporate and brand events, live houses, mini concerts and TEDx stages in Thailand.",
  },
  {
    q: "What is the Vibe Detection wristband?",
    a: "A sensor-enabled wristband that tracks audience movement and heart rate. It connects to the Livibe app over Bluetooth, produces a real-time Vibe Score for fan engagement and gives fans a concert recap they can share on social media. It is an optional add-on to the LED wristband system.",
  },
];

const th = [
  {
    q: "ริสแบนด์ LED ของ Livibe คืออะไร",
    a: "ริสแบนด์ LED ของ Livibe คืออุปกรณ์แสงแบบสวมข้อมือที่มอบให้ผู้ชมทุกคนในงาน ริสแบนด์จะแสดงแสงพร้อมกันตามจังหวะของการแสดง ทั้งการเปลี่ยนสีได้นับล้านสี คลื่นแสง สัญลักษณ์ และการแบ่งกลุ่มแสง ทำให้ผู้ชมทั้งงานกลายเป็นส่วนหนึ่งของการแสดงแสง",
  },
  {
    q: "ริสแบนด์ควบคุมด้วยวิธีใด",
    a: "ริสแบนด์ควบคุมแบบไร้สายด้วยสัญญาณอินฟราเรด นักออกแบบแสงจะสร้างคิวผ่าน Livibe Console ซึ่งทำงานร่วมกับ GrandMA ได้ จากนั้น IR Moving Head และ Washer ของ Livibe จะส่งคำสั่งไปยังผู้ชมทั่วสถานที่จัดงาน และสามารถกำหนดเฉพาะบางโซนได้",
  },
  {
    q: "Livibe มีอุปกรณ์ LED รุ่นใดบ้าง",
    a: "อุปกรณ์ของเราประกอบด้วยริสแบนด์รุ่น 2 LED, ริสแบนด์รุ่น 8 LED ที่ให้ความสว่างสูงเป็นพิเศษ, LED Stick แบบถือ และระบบ LED Venue ที่เชื่อมแสงของสถานที่จัดงานเข้ากับอุปกรณ์ที่ผู้ชมสวมใส่",
  },
  {
    q: "มีบริการเช่าริสแบนด์ LED สำหรับงานอีเวนต์หรือไม่",
    a: "Livibe ให้บริการเช่าริสแบนด์ LED และโซลูชันแสงสำหรับงานอีเวนต์แบบครบวงจร ตั้งแต่การจัดเตรียมอุปกรณ์ การวางระบบสัญญาณ ไปจนถึงการตั้งโปรแกรมเอฟเฟกต์ในวันงาน",
  },
  {
    q: "Livibe รองรับงานประเภทใดบ้าง",
    a: "เรารองรับงานคอนเสิร์ต เทศกาลดนตรี อีเวนต์ของแบรนด์และงานองค์กร ไลฟ์เฮาส์ มินิคอนเสิร์ต รวมถึงเวที TEDx ในประเทศไทย",
  },
  {
    q: "ริสแบนด์ Vibe Detection คืออะไร",
    a: "Vibe Detection คือริสแบนด์ที่ติดตั้งเซนเซอร์ตรวจจับการเคลื่อนไหวและอัตราการเต้นของหัวใจของผู้ชม เชื่อมต่อกับแอป Livibe ผ่าน Bluetooth เพื่อคำนวณ Vibe Score แบบเรียลไทม์ และจัดทำสรุปกิจกรรมหลังคอนเสิร์ตที่ผู้ชมสามารถแชร์ลงโซเชียลมีเดียได้ โดยเป็นอุปกรณ์เสริมที่เลือกใช้ร่วมกับระบบริสแบนด์ LED",
  },
];

export const faq = { en, th };

export function faqJsonLd(locale = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: faq[locale].map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
