'use client';

import { useRef, useState } from 'react';
import { CoffeeIcon } from './Icons';

interface CarouselSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  sideLabel?: string;
  sideValue?: string;
  promoCode?: string;
  promoDetail?: string;
}

const SLIDES: readonly CarouselSlide[] = [
  {
    id: 'about',
    badge: 'THỰC ĐƠN BREWLITE',
    title: 'Một ly cà phê, một ngày trọn vẹn',
    description:
      'Tuyển chọn các món cà phê, trà và bánh mộc mạc, được chăm chút kỹ lưỡng từ nguyên liệu đến từng giọt chiết xuất.',
  },
  {
    id: 'featured',
    badge: 'MÓN NỔI BẬT',
    title: 'Những món được yêu thích tại quầy',
    description:
      'Thưởng thức Cà phê sữa đá, Trà đào cam sả, Trà sữa truyền thống và Bánh Croissant được chuẩn bị tươi mới mỗi ngày.',
    sideLabel: 'Đa dạng lựa chọn',
    sideValue: 'Cà phê · Trà · Trà sữa · Bánh',
  },
  {
    id: 'promo',
    badge: 'KHUYẾN MÃI',
    title: 'Ưu đãi đặt món với mã BREW10',
    description:
      'Nhập mã BREW10 ở bước thanh toán để được giảm 10% giá trị đơn hàng, tối đa 15.000đ.',
    promoCode: 'BREW10',
    promoDetail: 'Giảm 10%, tối đa 15.000đ',
  },
];

const SLIDE_TITLE_CLASS =
  'font-display text-lg sm:text-2xl font-bold leading-snug sm:leading-tight tracking-tight text-bone';

export default function HomeCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const goToSlide = (index: number) => {
    const normalizedIndex = (index + SLIDES.length) % SLIDES.length;
    setActiveIndex(normalizedIndex);

    const track = trackRef.current;
    if (track && typeof track.scrollTo === 'function') {
      track.scrollTo({
        left: normalizedIndex * track.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;

    const nextIndex = Math.round(track.scrollLeft / track.clientWidth);
    const clampedIndex = Math.max(0, Math.min(SLIDES.length - 1, nextIndex));
    setActiveIndex(clampedIndex);
  };

  return (
    <section
      aria-label="Thông tin nổi bật BrewLite"
      className="overflow-hidden rounded-card border border-tan/60 bg-cream shadow-soft"
    >
      {/* Thanh trượt ngang dùng CSS scroll-snap */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {SLIDES.map((slide, index) => (
          <article
            key={slide.id}
            data-testid={`carousel-slide-${slide.id}`}
            className="w-full shrink-0 snap-start bg-gradient-to-br from-kombu to-kombu/90 text-bone px-4 py-4 sm:px-8 sm:py-5 flex flex-col justify-center min-h-[144px] sm:min-h-[156px]"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6">
              <div className="max-w-2xl space-y-1.5">
                <span className="inline-block rounded-full border border-tan/30 bg-bone/15 px-3 py-0.5 text-[11px] sm:text-xs font-bold tracking-wider text-tan">
                  {slide.badge}
                </span>
                {index === 0 ? (
                  <h1 className={SLIDE_TITLE_CLASS}>{slide.title}</h1>
                ) : (
                  <h2 className={SLIDE_TITLE_CLASS}>{slide.title}</h2>
                )}
                <p className="text-xs sm:text-sm leading-relaxed text-bone/85">
                  {slide.description}
                </p>
              </div>

              {slide.id === 'about' && (
                <div
                  aria-hidden="true"
                  className="hidden md:flex size-16 shrink-0 items-center justify-center rounded-full border border-tan/30 bg-bone/10 text-tan"
                >
                  <CoffeeIcon className="size-8" />
                </div>
              )}

              {slide.sideValue && (
                <div className="hidden md:block shrink-0 rounded-card border border-tan/35 bg-bone/12 px-4 py-2.5 text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-tan">
                    {slide.sideLabel}
                  </p>
                  <p className="mt-1 text-sm font-medium text-bone">{slide.sideValue}</p>
                </div>
              )}

              {slide.promoCode && (
                <div className="shrink-0 rounded-card border border-tan/35 bg-bone/12 px-4 py-2.5 text-left md:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-tan">
                    Mã khuyến mãi
                  </p>
                  <p className="mt-0.5 font-display text-lg sm:text-xl font-bold tracking-wider text-bone">
                    {slide.promoCode}
                  </p>
                  {slide.promoDetail && (
                    <p className="mt-0.5 text-xs text-bone/85">{slide.promoDetail}</p>
                  )}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Thanh điều khiển đơn giản: chấm tròn và nút trái/phải */}
      <div className="flex items-center justify-between border-t border-tan/50 bg-cream px-4 sm:px-6 py-2">
        <div className="flex items-center gap-2" role="group" aria-label="Chọn slide">
          {SLIDES.map((slide, index) => {
            const isActive = activeIndex === index;
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`Chuyển đến slide ${index + 1}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => goToSlide(index)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  isActive ? 'w-6 bg-kombu' : 'w-2.5 bg-tan hover:bg-moss'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Slide trước"
            onClick={() => goToSlide(activeIndex - 1)}
            className="grid size-8 place-items-center rounded-full border border-tan bg-bone text-noir hover:bg-tan/50 transition cursor-pointer"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Slide tiếp theo"
            onClick={() => goToSlide(activeIndex + 1)}
            className="grid size-8 place-items-center rounded-full border border-tan bg-bone text-noir hover:bg-tan/50 transition cursor-pointer"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
