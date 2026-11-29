'use client';

import { useRef, useState } from 'react';
import type { Product } from '../../services/api';

interface StaticSlideImage {
  src: string;
  alt: string;
}

/**
 * Ảnh cứng cho slide 1 (giới thiệu) và slide 3 (khuyến mãi),
 * lấy từ nguồn images.unsplash.com đang dùng trong dự án và khác ảnh các món nổi bật ở slide 2.
 */
const SLIDE_IMAGES: Record<'about' | 'promo', StaticSlideImage> = {
  about: {
    src: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500',
    alt: 'Ly cà phê sữa đá thơm mát tại BrewLite',
  },
  promo: {
    src: 'https://images.unsplash.com/photo-1712056407267-1a38c7024a8f?w=500',
    alt: 'Ly trà chanh mật ong mát lạnh ưu đãi mã BREW10',
  },
};

const MAX_FEATURED_IMAGES = 4;

interface CarouselSlide {
  id: 'about' | 'featured' | 'promo';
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

function selectFeaturedProducts(products: readonly Product[]): Product[] {
  const excludedUrls = new Set<string>([SLIDE_IMAGES.about.src, SLIDE_IMAGES.promo.src]);
  const seenUrls = new Set<string>();
  const inStock: Product[] = [];
  const outOfStock: Product[] = [];

  for (const product of products) {
    const trimmedUrl = typeof product.imageUrl === 'string' ? product.imageUrl.trim() : '';
    if (!trimmedUrl || excludedUrls.has(trimmedUrl) || seenUrls.has(trimmedUrl)) {
      continue;
    }
    seenUrls.add(trimmedUrl);

    if (product.stock > 0) {
      inStock.push(product);
    } else {
      outOfStock.push(product);
    }
  }

  return [...inStock, ...outOfStock].slice(0, MAX_FEATURED_IMAGES);
}

interface HomeCarouselProps {
  products?: Product[];
}

export default function HomeCarousel({ products = [] }: HomeCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const featuredProducts = selectFeaturedProducts(products);
  const visibleFeaturedProducts = featuredProducts.filter(
    (product) => !failedImages[`featured:${product.id}:${product.imageUrl}`]
  );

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
        {SLIDES.map((slide, index) => {
          const staticImage =
            slide.id === 'about'
              ? SLIDE_IMAGES.about
              : slide.id === 'promo'
                ? SLIDE_IMAGES.promo
                : null;
          const staticImageKey = staticImage ? `slide:${slide.id}:${staticImage.src}` : '';
          const showStaticImage = Boolean(staticImage && !failedImages[staticImageKey]);
          const showFeaturedImages =
            slide.id === 'featured' && visibleFeaturedProducts.length > 0;
          const hasVisualBackdrop = showStaticImage || showFeaturedImages;

          return (
            <article
              key={slide.id}
              data-testid={`carousel-slide-${slide.id}`}
              className="relative overflow-hidden w-full shrink-0 snap-start bg-gradient-to-br from-kombu to-kombu/90 text-bone px-4 py-4 sm:px-8 sm:py-5 flex flex-col justify-center min-h-[144px] sm:min-h-[156px]"
            >
              {/* Ảnh slide 1 và slide 3: nền mờ trên điện thoại, ảnh bên phải mờ dần vào nền xanh trên máy tính */}
              {showStaticImage && staticImage && (
                <div className="pointer-events-none absolute inset-0 md:left-auto md:right-0 md:w-[46%] lg:w-[44%]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Dùng thẻ img thuần đồng bộ với ProductCard */}
                  <img
                    src={staticImage.src}
                    alt={staticImage.alt}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    onError={() => markImageFailed(staticImageKey)}
                    className="h-full w-full object-cover blur-[2px] opacity-45 md:blur-none md:opacity-90 md:[mask-image:linear-gradient(to_right,transparent_0%,black_38%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-kombu/75 md:bg-transparent md:bg-gradient-to-r md:from-kombu md:via-kombu/50 md:to-transparent"
                  />
                </div>
              )}

              {/* Ảnh slide 2: cụm 3-4 món nổi bật bo góc khi có dữ liệu */}
              {showFeaturedImages && (
                <div className="pointer-events-none absolute inset-0 md:left-auto md:right-0 md:w-[44%] lg:w-[40%] md:py-3 md:pr-5 md:pl-4">
                  <div
                    className={`grid h-full w-full overflow-hidden gap-1.5 md:gap-2 p-2 md:p-0 ${
                      visibleFeaturedProducts.length === 1
                        ? 'grid-cols-1'
                        : visibleFeaturedProducts.length >= 3
                          ? 'grid-cols-2 grid-rows-2'
                          : 'grid-cols-2'
                    }`}
                  >
                    {visibleFeaturedProducts.map((product, productIdx) => {
                      const featuredKey = `featured:${product.id}:${product.imageUrl}`;
                      return (
                        <div
                          key={product.id}
                          className={`relative min-h-0 min-w-0 overflow-hidden rounded-control border border-tan/25 bg-kombu/40 ${
                            visibleFeaturedProducts.length === 3 && productIdx === 0
                              ? 'row-span-2'
                              : ''
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- Dùng thẻ img thuần đồng bộ với ProductCard */}
                          <img
                            src={product.imageUrl}
                            alt={`Món nổi bật: ${product.name}`}
                            loading="lazy"
                            onError={() => markImageFailed(featuredKey)}
                            className="h-full w-full object-cover blur-[2px] opacity-45 md:blur-none md:opacity-95"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-kombu/75 md:bg-transparent md:bg-gradient-to-r md:from-kombu md:via-kombu/45 md:to-transparent"
                  />
                </div>
              )}

              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6">
                <div
                  className={`space-y-1.5 ${
                    hasVisualBackdrop ? 'md:max-w-[58%] lg:max-w-[60%]' : 'max-w-2xl'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-full border border-tan/30 bg-bone/15 px-3 py-0.5 text-[11px] sm:text-xs font-bold tracking-wider text-tan">
                      {slide.badge}
                    </span>
                    {slide.promoCode && (
                      <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-tan/45 bg-bone/15 px-2.5 py-0.5 text-[11px] sm:text-xs">
                        <span className="font-display font-bold tracking-wider text-bone">
                          {slide.promoCode}
                        </span>
                        {slide.promoDetail && (
                          <span className="text-tan">· {slide.promoDetail}</span>
                        )}
                      </div>
                    )}
                  </div>
                  {index === 0 ? (
                    <h1 className={SLIDE_TITLE_CLASS}>{slide.title}</h1>
                  ) : (
                    <h2 className={SLIDE_TITLE_CLASS}>{slide.title}</h2>
                  )}
                  <p className="text-xs sm:text-sm leading-relaxed text-bone/85">
                    {slide.description}
                  </p>
                </div>

                {slide.sideValue && !showFeaturedImages && (
                  <div className="hidden md:block shrink-0 rounded-card border border-tan/35 bg-bone/12 px-4 py-2.5 text-right">
                    <p className="text-xs font-semibold uppercase tracking-wider text-tan">
                      {slide.sideLabel}
                    </p>
                    <p className="mt-1 text-sm font-medium text-bone">{slide.sideValue}</p>
                  </div>
                )}
              </div>
            </article>
          );
        })}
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
