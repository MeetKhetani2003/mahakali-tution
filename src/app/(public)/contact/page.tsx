"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSubmitAdmission } from '@/lib/api-mock';
import { MapPin, Phone, Mail, Clock, Send, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email("Valid email required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export default function Contact() {
  const { toast } = useToast();
  const submitMutation = useSubmitAdmission();

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      message: "",
    },
  });

  function onSubmit(values: z.infer<typeof contactSchema>) {
    // We map contact form to an admission with "General Inquiry" course
    submitMutation.mutate({
      data: {
        name: values.name,
        phone: values.phone,
        email: values.email,
        course: "General Inquiry",
        notes: values.message
      }
    }, {
      onSuccess: () => {
        toast({
          title: "Message Sent Successfully",
          description: "We will get back to you shortly.",
        });
        form.reset();
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to send message. Please try again.",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="pb-20 bg-muted/20 min-h-screen">
      {/* Page Header */}
      <div className="bg-sidebar py-16 text-center border-b-[6px] border-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">Contact Us</h1>
          <p className="text-sidebar-foreground/80 max-w-2xl mx-auto text-lg">
            Have questions? We're here to help. Reach out to us via phone, email, or visit our center.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Contact Info Cards */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-border shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground mb-2">Visit Us</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Deepamit Complex, Third Floor,<br />
                  Chandralok Road, Deesa,<br />
                  Gujarat 385535
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground mb-2">Call Us</h3>
                <div className="space-y-1">
                  <a href="tel:8160536944" className="block text-muted-foreground text-sm hover:text-primary font-medium">+91 81605 36944</a>
                  <a href="tel:6354831372" className="block text-muted-foreground text-sm hover:text-primary font-medium">+91 63548 31372</a>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6 text-chart-2" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground mb-2">Office Hours</h3>
                <p className="text-muted-foreground text-sm">
                  Monday - Saturday<br />
                  8:00 AM - 8:00 PM<br />
                  <span className="text-destructive font-semibold text-xs mt-1 block">Sunday Closed</span>
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white p-8 rounded-2xl border border-border shadow-sm h-full">
              <h2 className="text-2xl font-heading font-bold text-foreground mb-6">Send us a Message</h2>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" className="bg-muted/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+91" className="bg-muted/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="john@example.com" className="bg-muted/50" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Message</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="How can we help you?" 
                            className="min-h-[150px] bg-muted/50 resize-none" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    disabled={submitMutation.isPending}
                    className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 mt-4"
                  >
                    {submitMutation.isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    ) : (
                      <Send className="w-5 h-5 mr-2" />
                    )}
                    Send Message
                  </Button>
                </form>
              </Form>
            </div>
          </div>

        </div>

        {/* Map */}
        <div className="mt-12 bg-white p-2 rounded-2xl border border-border shadow-sm h-[400px]">
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14631.968875503837!2d72.164319!3d24.2568!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c80dbb5a96323%3A0x600b3e58ddf9f688!2sDeesa%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" 
            width="100%" 
            height="100%" 
            style={{ border: 0, borderRadius: '12px' }} 
            allowFullScreen 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Mahakali Computer Academy Location"
          ></iframe>
        </div>
      </div>
    </div>
  );
}
