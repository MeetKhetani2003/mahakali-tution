"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Trophy, Users, BookOpen, HeartHandshake } from 'lucide-react';
const director1Path = '/image_1784024036639.png';;
const director2Path = '/image_1784024042960.png';;

export default function About() {
  return (
    <div className="pb-20">
      {/* Page Header */}
      <div className="bg-sidebar py-16 text-center border-b-[6px] border-secondary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">About Our Institute</h1>
          <p className="text-sidebar-foreground/80 max-w-2xl mx-auto text-lg">
            Empowering students with practical computer education since our inception.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-heading font-bold text-primary">Mission & Vision</h2>
            <div className="w-20 h-1.5 bg-secondary rounded-full"></div>
            <p className="text-muted-foreground leading-relaxed text-lg">
              Mahakali Computer Academy was founded with a clear vision: to bring high-quality, job-oriented computer education to the students of Deesa and surrounding areas.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We believe that technical skills shouldn't be a privilege for a few, but a foundation for everyone's career. Our courses are designed not just to pass exams, but to provide hands-on experience that employers are actively looking for.
            </p>
            <ul className="space-y-3 pt-4">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-secondary shrink-0 mt-0.5" />
                <span className="text-foreground font-medium">Provide accessible and affordable technical education</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-secondary shrink-0 mt-0.5" />
                <span className="text-foreground font-medium">Bridge the gap between academic knowledge and industry requirements</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-secondary shrink-0 mt-0.5" />
                <span className="text-foreground font-medium">Empower rural youth with digital literacy and career opportunities</span>
              </li>
            </ul>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="bg-primary/5 p-6 rounded-2xl text-center">
              <Trophy className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="font-heading font-bold text-xl text-foreground mb-2">Excellence</h3>
              <p className="text-sm text-muted-foreground">Committed to highest standards of education</p>
            </div>
            <div className="bg-secondary/10 p-6 rounded-2xl text-center translate-y-8">
              <Users className="w-10 h-10 text-secondary mx-auto mb-4" />
              <h3 className="font-heading font-bold text-xl text-foreground mb-2">Community</h3>
              <p className="text-sm text-muted-foreground">Building a supportive learning environment</p>
            </div>
            <div className="bg-chart-2/10 p-6 rounded-2xl text-center">
              <BookOpen className="w-10 h-10 text-chart-2 mx-auto mb-4" />
              <h3 className="font-heading font-bold text-xl text-foreground mb-2">Knowledge</h3>
              <p className="text-sm text-muted-foreground">Practical, up-to-date curriculum</p>
            </div>
            <div className="bg-chart-4/10 p-6 rounded-2xl text-center translate-y-8">
              <HeartHandshake className="w-10 h-10 text-chart-4 mx-auto mb-4" />
              <h3 className="font-heading font-bold text-xl text-foreground mb-2">Support</h3>
              <p className="text-sm text-muted-foreground">100% placement assistance & guidance</p>
            </div>
          </motion.div>
        </div>

        {/* Core Values / Features */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-foreground mb-4">Why Choose Us</h2>
            <div className="w-20 h-1.5 bg-secondary rounded-full mx-auto"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Government Recognized', desc: 'Valid certificates for all govt jobs' },
              { title: 'Expert Faculty', desc: 'Learn from industry professionals' },
              { title: 'Modern Lab', desc: 'High-end PCs with latest software' },
              { title: 'Small Batches', desc: 'Personalized attention to every student' },
              { title: 'Affordable Fees', desc: 'Quality education within reach' },
              { title: 'Job Assistance', desc: 'Dedicated placement cell' },
              { title: 'Practical Learning', desc: 'Focus on hands-on project work' },
              { title: 'Career Guidance', desc: 'Counseling for your future path' }
            ].map((feature, i) => (
              <div key={i} className="bg-white border border-border p-6 rounded-xl hover:shadow-md transition-shadow group">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                  <span className="font-bold text-primary group-hover:text-white">{i + 1}</span>
                </div>
                <h4 className="font-bold text-foreground mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-foreground mb-4">Our Leadership</h2>
            <div className="w-20 h-1.5 bg-secondary rounded-full mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-8 border border-border shadow-sm flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left">
              <img src={director1Path} alt="Dashrathsinh Mangalsinh Parmar" className="w-32 h-32 rounded-xl object-cover shadow-md shrink-0" />
              <div>
                <h3 className="text-xl font-heading font-bold text-foreground">Dashrathsinh M. Parmar</h3>
                <p className="text-secondary font-semibold text-sm mb-3">Academic Director</p>
                <p className="text-muted-foreground text-sm mb-4">
                  Visionary leader with a passion for empowering rural youth through digital literacy and modern skill development.
                </p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <span className="px-2 py-1 bg-muted rounded text-xs font-medium">Administration</span>
                  <span className="px-2 py-1 bg-muted rounded text-xs font-medium">Strategy</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-8 border border-border shadow-sm flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left">
              <img src={director2Path} alt="Komalben Javanji Thakor" className="w-32 h-32 rounded-xl object-cover shadow-md shrink-0" />
              <div>
                <h3 className="text-xl font-heading font-bold text-foreground">Komalben J. Thakor</h3>
                <p className="text-secondary font-semibold text-sm mb-3">Managing Director</p>
                <p className="text-muted-foreground text-sm mb-4">
                  Dedicated educator ensuring our curriculum remains industry-relevant and our teaching methodologies are highly effective.
                </p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <span className="px-2 py-1 bg-muted rounded text-xs font-medium">Academics</span>
                  <span className="px-2 py-1 bg-muted rounded text-xs font-medium">Student Success</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
