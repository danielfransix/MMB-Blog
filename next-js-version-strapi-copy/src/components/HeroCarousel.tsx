'use client';
import { useState, useRef, useEffect } from 'react';
import HeroCard from './HeroCard';

interface HeroPost {
  id: number;
  title: string;
  href: string;
  imageSrc: string;
}

interface HeroCarouselProps {
  posts: HeroPost[];
}

export default function HeroCarousel({ posts }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(800);
  const carouselRef = useRef<HTMLDivElement>(null);
  
  // Use all passed posts
  const displayPosts = posts;
  const maxIndex = displayPosts.length - 1;

  // Calculate card width
  // Desktop: 35% of viewport (half of previous 70%)
  // Mobile: 72% of viewport (next card peeks in) for better readability
  const isMobile = viewportWidth < 768;
  const cardWidth = viewportWidth * (isMobile ? 0.72 : 0.35);
  const gap = 16;
  const containerWidth = cardWidth * displayPosts.length + gap * (displayPosts.length - 1);

  useEffect(() => {
    const updateViewportWidth = () => {
      setViewportWidth(window.innerWidth);
    };

    // Set initial width
    updateViewportWidth();

    // Add resize listener
    window.addEventListener('resize', updateViewportWidth);

    // Cleanup
    return () => window.removeEventListener('resize', updateViewportWidth);
  }, []);

  const step = cardWidth + gap;
  // Full-bleed scroller; first card aligns with the page content edge.
  const edge = 'max(3rem, calc((100% - 1296px) / 2 + 3rem))';

  const scrollToIndex = (index: number) => {
    const i = Math.max(0, Math.min(maxIndex, index));
    setCurrentIndex(i);
    carouselRef.current?.scrollTo({ left: i * step, behavior: 'smooth' });
  };

  const goToPrevious = () => scrollToIndex(currentIndex - 1);
  const goToNext = () => scrollToIndex(currentIndex + 1);
  const goToSlide = (index: number) => scrollToIndex(index);

  // Keep the dots in sync with native touch / trackpad scrolling.
  const handleScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    const index = atEnd ? maxIndex : Math.round(el.scrollLeft / step);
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
            <div key={post.id} className="flex-shrink-0 snap-start" style={{ width: `${cardWidth}px` }}>
              <HeroCard title={post.title} href={post.href} imageSrc={post.imageSrc} />
            </div>
          ))}
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="flex justify-center items-center gap-4 mt-8 max-w-[1296px] mx-auto px-12">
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