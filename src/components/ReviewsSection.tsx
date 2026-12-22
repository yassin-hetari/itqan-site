import { Star, Quote, MapPin } from "lucide-react";
import type { ClientReview } from "@/lib/data/types";

interface ReviewsSectionProps {
  reviews: ClientReview[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section
      id="reviews"
      className="py-16 sm:py-24 bg-charcoal-deep text-ink-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-block text-sm font-extrabold text-amber-gold mb-2">
              آراء عملائنا
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-3">
              كلام عملائنا اللي تعاملوا معنا في الرياض
            </h2>
            <p className="text-base sm:text-lg text-ink-light-muted leading-[1.8]">
              ثقة الناس هي أكبر شهادة نعتز فيها — كل عميل نسلمه شغله نظيف ومرتب
              وعلى الموعد اللي اتفقنا عليه.
            </p>
          </div>

          <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-charcoal-surface border border-white/10 shrink-0">
            <div className="flex items-center gap-0.5 text-amber-gold">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-5 h-5 fill-amber-gold text-amber-gold" />
              ))}
            </div>
            <div className="leading-tight">
              <span className="block text-base font-black text-white">
                5.0 / 5.0
              </span>
              <span className="block text-xs text-ink-light-muted">
                تقييم عملائنا الدائم
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="bg-charcoal-surface rounded-2xl p-6 sm:p-7 border border-white/10 hover:border-amber-gold/50 transition-colors flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`تقييم ${review.rating} من 5 نجوم`}
                  >
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-amber-gold text-amber-gold"
                      />
                    ))}
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-gold/15 text-amber-gold text-xs font-bold">
                    {review.service}
                  </span>
                </div>

                <Quote className="w-7 h-7 text-amber-gold/40 mb-2" />
                <p className="text-base text-ink-light/95 leading-[1.9] font-medium">
                  {review.comment}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-amber-gold text-white font-black text-lg flex items-center justify-center shrink-0">
                    {review.name.trim().charAt(0)}
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      {review.name}
                    </h3>
                    <p className="inline-flex items-center gap-1 text-xs sm:text-sm text-ink-light-muted">
                      <MapPin className="w-3.5 h-3.5 text-amber-gold shrink-0" />
                      <span>{review.district}</span>
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
