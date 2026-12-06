'use client';
import { useState, useRef } from 'react';
import HeroCard from './HeroCard';

interface HeroPost {
  id: number;
  title: string;
  href: string;
  imageSrc: string;
  backdrop?: string | null;
}

interface HeroCarouselProps {
  posts: HeroPost[];
}

export default function HeroCarousel({ posts }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const displayPosts = posts;
  const maxIndex = displayPosts.length - 1;
  const gap = 16;

  // Card width is pure CSS (72vw mobile so the next card peeks in, 35vw desktop),
  // so the first paint is already final: no JS-driven resize jump after hydration.
  // The scroll step is measured from the DOM when needed.
  const getStep = () => {
    const first = carouselRef.current?.firstElementChild as HTMLElement | null;
    return (first?.offsetWidth ?? 0) + gap;
  };

  // Full-bleed scroller; first card aligns with the page content edge.
  const edge = 'max(1.5rem, calc((100% - 1296px) / 2 + 1.5rem))';

  const scrollToIndex = (index: number) => {
    const i = Math.max(0, Math.min(maxIndex, index));
    setCurrentIndex(i);
    carouselRef.current?.scrollTo({ left: i * getStep(), behavior: 'smooth' });
  };

  const goToPrevious = () => scrollToIndex(currentIndex - 1);
  const goToNext = () => scrollToIndex(currentIndex + 1);
  const goToSlide = (index: number) => scrollToIndex(index);

  // Keep the dots in sync with native touch / trackpad scrolling.
  const handleScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    const index = atEnd ? maxIndex : Math.round(el.scrollLeft / getStep());
    setCurrentIndex(Math.max(0, Math.min(maxIndex, index)));
  };

  return (
    <div className="relative w-full overflow-hidden bg-white">
      <div>
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ gap: `${gap}px`, paddingInline: edge, scrollPaddingInline: edge, paddingBlock: "0.5rem", marginBlock: "-0.5rem" }}
        >
          {displayPosts.map((post) => (
            <div key={post.id} className="w-[72vw] flex-shrink-0 snap-start md:w-[35vw]">
              <HeroCard title={post.title} href={post.href} imageSrc={post.imageSrc} backdrop={post.backdrop} />
            </div>
          ))}
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="flex justify-center items-center gap-4 mt-8 max-w-[1296px] mx-auto px-6">
        <button
          onClick={goToPrevious}
          disabled={currentIndex === 0}
          className="p-2 rounded-[2px] border-2 border-black hover:border-[var(--hover-green)] hover:text-[var(--hover-green)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Previous slide"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15,18 9,12 15,6"></polyline>
          </svg>
        </button>
        
        <div className="carousel-dots-container">
          {displayPosts.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`carousel-dot w-3 h-3 rounded-full transition-colors ${
                currentIndex === index ? 'active bg-black' : 'inactive bg-gray-300 hover:bg-[var(--hover-green)]'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
        
        <button
          onClick={goToNext}
          disabled={currentIndex === maxIndex}
          className="p-2 rounded-[2px] border-2 border-black hover:border-[var(--hover-green)] hover:text-[var(--hover-green)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Next slide"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9,18 15,12 9,6"></polyline>
          </svg>
        </button>
      </div>
    </div>
  );
}