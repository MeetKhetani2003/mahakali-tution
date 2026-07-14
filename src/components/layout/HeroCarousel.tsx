"use client";

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Award, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const slides = [
  {
    id: 1,
    image: '/banners/hero_banner_1.png',
    title: 'Build Your Career With Mahakali Academy',
    description: 'Transforming ambition into achievement. Join the most trusted computer education institute in Deesa.',
    badge: 'Government Recognized',
  },
  {
    id: 2,
    image: '/banners/hero_banner_2.png',
    title: 'Master Modern Technologies',
    description: 'From foundational computer concepts to advanced programming, we provide comprehensive training.',
    badge: 'Expert Led Courses',
  },
  {
    id: 3,
    image: '/banners/hero_banner_3.png',
    title: 'Your Future Starts Here',
    description: 'Equip yourself with the tools for success. 100% practical training and placement assistance.',
    badge: '100% Placement Assistance',
  }
];

export function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 40 });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);

    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 6000);
    return () => clearInterval(interval);
  }, [emblaApi, onSelect]);

  return (
    <section className="relative w-full h-[600px] md:h-[700px] lg:h-[800px] overflow-hidden bg-black">
      <div className="w-full h-full" ref={emblaRef}>
        <div className="flex w-full h-full touch-pan-y">
          {slides.map((slide, index) => (
            <div key={slide.id} className="relative flex-[0_0_100%] min-w-0 w-full h-full">
              {/* Full Screen Image without heavy dark overlay */}
              <img 
                src={slide.image} 
                alt={slide.title} 
                className="w-full h-full object-cover"
              />
              
              {/* Glassmorphism content box positioned on the left/bottom */}
              <div className="absolute inset-0 flex items-center justify-start container mx-auto px-4 sm:px-8">
                <div className="max-w-xl bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-3xl shadow-2xl transition-all transform duration-700 delay-100 opacity-0 translate-y-10"
                     style={{
                       opacity: selectedIndex === index ? 1 : 0,
                       transform: selectedIndex === index ? 'translateY(0)' : 'translateY(40px)'
                     }}>
                  
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-white mb-6 shadow-sm">
                    <Award className="w-4 h-4" />
                    <span className="text-sm font-semibold tracking-wide">{slide.badge}</span>
                  </div>
                  
                  <h1 className="text-3xl md:text-5xl font-heading font-bold leading-tight mb-4 text-white drop-shadow-md">
                    {slide.title}
                  </h1>
                  
                  <p className="text-lg text-white/90 mb-8 leading-relaxed drop-shadow-sm font-medium">
                    {slide.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4">
                    <Link href="/admission">
                      <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12 px-8 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                        Enroll Now
                      </Button>
                    </Link>
                    <Link href="/courses">
                      <Button size="lg" variant="outline" className="border-2 border-white/40 text-white hover:bg-white hover:text-black font-bold h-12 px-8 rounded-full bg-black/20 backdrop-blur-sm transition-all">
                        Explore Courses
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-3 z-20">
        {slides.map((_, index) => (
          <button
            key={index}
            className={"w-3 h-3 rounded-full transition-all duration-500 " + (index === selectedIndex ? "bg-primary w-10 shadow-lg" : "bg-white/50 hover:bg-white/90")}
            onClick={() => emblaApi?.scrollTo(index)}
            aria-label={"Go to slide " + (index + 1)}
          />
        ))}
      </div>

      {/* Navigation Arrows */}
      <button 
        onClick={scrollPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-black/20 hover:bg-black/50 text-white flex items-center justify-center backdrop-blur-md transition-all z-20 border border-white/20 hover:scale-110 shadow-xl hidden md:flex"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-8 h-8" />
      </button>
      
      <button 
        onClick={scrollNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-black/20 hover:bg-black/50 text-white flex items-center justify-center backdrop-blur-md transition-all z-20 border border-white/20 hover:scale-110 shadow-xl hidden md:flex"
        aria-label="Next slide"
      >
        <ChevronRight className="w-8 h-8" />
      </button>
    </section>
  );
}
