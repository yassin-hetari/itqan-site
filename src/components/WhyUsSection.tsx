import {
  ShieldCheck,
  HardHat,
  Clock,
  BadgeCheck,
  ReceiptText,
  Users,
} from "lucide-react";

const PILLARS = [
  {
    Icon: BadgeCheck,
    title: "شغل نظيف ومرتب",
    description:
      "نغطي الأرضيات والأثاث قبل ما نبدأ، ونسلّمك المكان نظيف وجاهز بعد كل مرحلة بدون إزعاج أو فوضى.",
  },
  {
    Icon: ReceiptText,
    title: "أسعار مناسبة وواضحة",
    description:
      "نعطيك تسعيرة مفصلة بالريال السعودي قبل أي شغل — ما فيه رسوم مخفية ولا زيادات مفاجئة.",
  },
  {
    Icon: Clock,
    title: "التزام تام بالمواعيد",
    description:
      "نتفق على موعد بدء وتسليم واضح ونلتزم فيه، مع متابعة مستمرة عشان تكون بالصورة خطوة بخطوة.",
  },
  {
    Icon: ShieldCheck,
    title: "ضمان على الشغل والخامات",
    description:
      "نشتغل بمواد أصلية ونضمن لك السباكة والتشطيبات عشان ترتاح بالك وتعيش في بيتك بدون قلق.",
  },
  {
    Icon: HardHat,
    title: "خبرة عملية وميزان ليزر",
    description:
      "فريقنا عنده خبرة طويلة بالتفاصيل الدقيقة: استواء البلاط بالليزر، اختبار ضغط السباكة، ونعومة البوية.",
  },
  {
    Icon: Users,
    title: "كل التخصصات مع فريق واحد",
    description:
      "سباكة، تشطيبات، ترميمات، بلاط، وبوية — نرتب لك الشغل كامل تحت إشراف واحد ونوفر عليك الوقت والمجهود.",
  },
];

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "تواصل فوري",
    description: "اتصل فينا أو راسلنا واتساب أو احجز معاينة من الموقع.",
  },
  {
    number: "02",
    title: "معاينة مجانية وتسعير",
    description: "نجيك للموقع ونعطيك السعر الواضح والمدة بالضبط.",
  },
  {
    number: "03",
    title: "تنفيذ نظيف ومرتب",
    description: "فريقنا ينجز الشغل بخامات أصلية ومتابعة يومية.",
  },
  {
    number: "04",
    title: "تسليم وضمان",
    description: "تفحص كل شيء بنفسك وتستلم البيت نظيف ومضمون.",
  },
];

export function WhyUsSection() {
  return (
    <section
      id="why-us"
      className="py-16 sm:py-24 bg-white border-y border-stone-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="inline-block text-sm font-extrabold text-amber-gold-hover mb-2">
            لماذا تختارنا
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-ink-primary leading-tight mb-3">
            فريق خبرة يريح بالك من أول يوم
          </h2>
          <p className="text-base sm:text-lg text-ink-muted leading-[1.8]">
            نركز على التفاصيل اللي تهم كل صاحب بيت: أمانة، دقة بالشغل، نظافة،
            وسعر يناسبك.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {PILLARS.map(({ Icon, title, description }) => (
            <div
              key={title}
              className="p-6 sm:p-7 rounded-2xl bg-off-white border border-stone-border hover:border-amber-gold/70 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-charcoal-deep text-amber-gold flex items-center justify-center mb-5">
                <Icon className="w-6 h-6" strokeWidth={1.9} />
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-ink-primary mb-2.5">
                {title}
              </h3>
              <p className="text-base text-ink-muted leading-[1.8]">
                {description}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-charcoal-deep text-ink-light p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8 pb-5 border-b border-white/15">
            <h3 className="text-xl sm:text-2xl font-black text-white">
              كيف نشتغل معك من أول اتصال للتسليم؟
            </h3>
            <span className="text-sm font-bold text-amber-gold">
              4 خطوات بسيطة وواضحة
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {WORKFLOW_STEPS.map((step, idx) => (
              <div
                key={step.number}
                className={`relative ${
                  idx > 0 ? "lg:border-s lg:border-white/15 lg:ps-7" : ""
                }`}
              >
                <span className="block text-3xl font-black text-amber-gold mb-2">
                  {step.number}
                </span>
                <h4 className="text-base sm:text-lg font-extrabold text-white mb-1.5">
                  {step.title}
                </h4>
                <p className="text-sm sm:text-base text-ink-light-muted leading-[1.75]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
