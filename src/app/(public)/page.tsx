"use client";
import { HeroCarousel } from '@/components/layout/HeroCarousel';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
;
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Award, Users, GraduationCap, Briefcase, Star, Clock, Quote } from 'lucide-react';
import { useListGallery } from '@/lib/api-mock';
import { ReviewModal } from '@/components/ReviewModal';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

const director1Path = '/image_1784024036639.png';;
const director2Path = '/image_1784024042960.png';;
const heroBgPath = '/generated_images/hero-bg.jpg';;
const modernLabPath = '/generated_images/modern-lab.jpg';;

export default function Home() {
  const [courses, setCourses] = useState<any[]>([]);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [placements, setPlacements] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  
  const fetchReviews = () => {
    fetch('/api/reviews')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setReviews(data); })
      .catch(console.error);
  };

  const { data: galleryData } = useListGallery();

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setCourses(data); })
      .catch(console.error);
    
    fetch('/api/gallery')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setGalleryItems(data); })
      .catch(console.error);

    fetch('/api/placements')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setPlacements(data); })
      .catch(console.error);

    fetchReviews();
  }, []);

  const topCourses = courses.slice(0, 6);
  const gallery = galleryData || [];

  
  return (
    <div className="w-full">
<HeroCarousel />

      {/* Stats Section */}
      <section className="relative z-20 -mt-16 container mx-auto px-4 mb-20">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-border">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center divide-x divide-border">
            <div>
              <div className="text-3xl font-heading font-bold text-primary mb-1">5000+</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Students</div>
            </div>
            <div>
              <div className="text-3xl font-heading font-bold text-primary mb-1">23+</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Courses</div>
            </div>
            <div>
              <div className="text-3xl font-heading font-bold text-primary mb-1">4000+</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Certificates</div>
            </div>
            <div>
              <div className="text-3xl font-heading font-bold text-primary mb-1">95%</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Placement</div>
            </div>
            <div>
              <div className="text-3xl font-heading font-bold text-primary mb-1">10+</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Years Exp.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Courses */}
      <section className="py-24 bg-gray-50 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-between items-end mb-16">
            <div>
              <h2 className="text-4xl font-heading font-extrabold text-gray-900 mb-4">Our Top Courses</h2>
              <p className="text-gray-500 text-lg max-w-2xl">Industry-relevant programs designed to build your practical skills and accelerate your career.</p>
            </div>
            <Link href="/courses" className="hidden sm:flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all">
              View All Courses <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {topCourses.map((course) => (
              <div key={course.id} className="bg-white rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col group">
                {/* Image Header */}
                <div className="h-56 relative overflow-hidden bg-gray-100">
                  {course.bannerImage ? (
                    <img 
                      src={course.bannerImage} 
                      alt={course.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 text-primary/40 font-bold text-lg">
                      {course.shortName}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur text-primary text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                    {course.category || 'General'}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-8 flex-1 flex flex-col relative bg-white">
                  <h3 className="text-xl font-heading font-extrabold mb-3 group-hover:text-primary transition-colors leading-snug text-gray-900">
                    {course.name}
                  </h3>
                  
                  <p className="text-gray-500 text-sm line-clamp-2 mb-6 leading-relaxed">
                    {course.description || "Comprehensive course covering fundamental to advanced concepts."}
                  </p>
                  
                  <div className="space-y-3 mt-auto">
                    <div className="flex items-center gap-3 text-sm font-semibold text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <Clock className="w-4 h-4 text-secondary" />
                      <span>{course.duration} {course.durationUnit}</span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-8 py-5 border-t border-gray-50 bg-gray-50/50 flex items-center justify-between">
                  <div className="font-extrabold text-primary text-lg">
                    {course.fees ? `₹${course.fees.toLocaleString()}` : 'Contact Us'}
                  </div>
                  <Link 
                    href={`/courses/${course.id}`}
                    className="w-12 h-12 rounded-full bg-white shadow-sm border border-gray-200 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white group-hover:shadow-md group-hover:border-primary transition-all duration-300"
                  >
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center sm:hidden">
            <Link href="/courses" className="inline-flex items-center gap-2 text-primary font-bold hover:underline">
              View All Courses <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold text-gray-900 mb-4">Why Choose Mahakali Education and Charitable Trust?</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">We provide the perfect environment for learning, innovating, and securing your future in the tech industry.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Briefcase, title: "100% Placement", desc: "Dedicated placement cell ensuring job opportunities for every qualified student." },
              { icon: Award, title: "Govt. Approved", desc: "Our certificates are recognized by government bodies and top private companies." },
              { icon: CheckCircle2, title: "Modern Labs", desc: "State-of-the-art computer labs with the latest hardware and software." },
              { icon: GraduationCap, title: "Expert Faculty", desc: "Learn from industry professionals with years of practical experience." }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-6">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Placements & Career Success */}
      <section className="py-24 bg-gray-50 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-heading font-extrabold text-gray-900 mb-4">Placement & Career Success</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">Our dedicated placement cell ensures every qualified student lands their dream job.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              { name: "Rahul Sharma", role: "Software Engineer", company: "TCS", image: "/gallery_grad.png", package: "4.5 LPA" },
              { name: "Priya Patel", role: "UI/UX Designer", company: "Infosys", image: "/gallery_lab.png", package: "5.0 LPA" },
              { name: "Amit Kumar", role: "Data Analyst", company: "Wipro", image: "/gallery_grad.png", package: "4.8 LPA" }
            ].map((alumni, i) => (
              <div key={i} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all group text-center">
                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-6 border-4 border-gray-50">
                  <img src={alumni.image} alt={alumni.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{alumni.name}</h3>
                <p className="text-primary font-semibold mb-4">{alumni.role}</p>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500 bg-gray-50 py-2 rounded-xl">
                  <span>Placed at <strong className="text-gray-900">{alumni.company}</strong></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                  <span className="font-bold text-green-600">{alumni.package}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100 text-center">
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-8">Top Recruiting Partners</p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
              {['Microsoft', 'Google', 'TCS', 'Infosys', 'Wipro', 'Tech Mahindra', 'Accenture'].map((company, i) => (
                <div key={i} className="text-2xl font-bold font-heading text-gray-800 hover:text-primary transition-colors">
                  {company}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Academy Gallery */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-heading font-extrabold text-gray-900 mb-4">Life at Mahakali Education and Charitable Trust</h2>
              <p className="text-gray-500 text-lg max-w-2xl">Take a glimpse into our modern campus, computer labs, and student activities.</p>
            </div>
          </div>
          
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryItems.length > 0 ? galleryItems.map((item, i) => (
              <div key={item.id || i} className="relative h-[300px] rounded-3xl overflow-hidden group shadow-md bg-gray-100">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 text-white pr-6">
                  <h3 className="text-xl font-bold leading-tight">{item.title}</h3>
                </div>
              </div>
            )) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                Gallery is being updated. Check back soon!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials & Reviews */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-heading font-extrabold text-gray-900 mb-4">Student Reviews</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-8">Hear from our students about their learning experience with us.</p>
            <button 
              onClick={() => {
                if (user) {
                  setIsReviewModalOpen(true);
                } else {
                  router.push('/login?callbackUrl=/');
                }
              }}
              className="px-6 py-3 bg-primary text-white font-bold rounded-full hover:bg-primary/90 transition-colors shadow-lg hover:shadow-xl"
            >
              Write a Review
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews.length > 0 ? reviews.map((review, i) => (
              <div key={review.id || i} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative">
                <Quote className="absolute top-8 right-8 w-12 h-12 text-primary/10" />
                <div className="flex gap-1 mb-6 text-yellow-400">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className={`w-5 h-5 ${idx < (review.rating || 5) ? 'fill-current' : 'text-gray-200'}`} />
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed mb-8 italic">"{review.message}"</p>
                <div className="flex items-center gap-4 border-t border-gray-50 pt-6 mt-auto">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xl">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{review.name}</h4>
                    {review.course && <p className="text-sm text-gray-500">{review.course}</p>}
                  </div>
                </div>
              </div>
            )) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                No reviews yet. Be the first to leave a review!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Directors Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold text-foreground mb-4">Meet Our Directors</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Guided by visionaries dedicated to providing the best technical education in the region.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-8 border border-border shadow-sm hover:shadow-md transition-shadow text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
              <img src={director1Path} alt="Dashrathsinh Mangalsinh Parmar" className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white shadow-lg mb-6 relative z-10" />
              <h3 className="text-xl font-heading font-bold text-foreground">Dashrathsinh Mangalsinh Parmar</h3>
              <p className="text-secondary font-semibold text-sm mb-4">Academic Director</p>
              <p className="text-muted-foreground text-sm leading-relaxed">
                With over a decade of experience in computer education, deeply committed to bridging the digital divide in rural Gujarat.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 border border-border shadow-sm hover:shadow-md transition-shadow text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -ml-10 -mt-10" />
              <img src={director2Path} alt="Komalben Javanji Thakor" className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white shadow-lg mb-6 relative z-10" />
              <h3 className="text-xl font-heading font-bold text-foreground">Komalben Javanji Thakor</h3>
              <p className="text-secondary font-semibold text-sm mb-4">Managing Director</p>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Expert in curriculum design and technical training, ensuring our courses meet the highest industry standards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-primary text-primary-foreground relative overflow-hidden">
        <img src={modernLabPath} alt="Lab" className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-overlay" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold mb-4 text-white">Why Choose Mahakali Education and Charitable Trust?</h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto">We don't just teach computer courses; we build careers.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { title: 'Govt. Recognized', icon: Award },
              { title: 'Expert Faculty', icon: Users },
              { title: 'Modern Lab', icon: Briefcase },
              { title: 'Job Assistance', icon: Star },
            ].map((feature, i) => (
              <div key={i} className="bg-white/10 border border-white/20 p-6 rounded-xl text-center backdrop-blur-sm">
                <feature.icon className="w-8 h-8 text-secondary mx-auto mb-3" />
                <h4 className="font-bold text-sm md:text-base text-white">{feature.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ReviewModal 
        isOpen={isReviewModalOpen} 
        onClose={() => setIsReviewModalOpen(false)} 
        onSuccess={fetchReviews} 
      />
    </div>
  );
}



