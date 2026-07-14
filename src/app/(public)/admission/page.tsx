"use client";
export const dynamic = 'force-dynamic';

import React, { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSubmitAdmission, useListCourses } from '@/lib/api-mock';
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
;

const admissionSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.string().min(1, "Gender is required"),
  qualification: z.string().min(1, "Qualification is required"),
  course: z.string().min(1, "Please select a course"),
  address: z.string().min(10, "Full address is required"),
  photoUrl: z.string().optional(),
  documentUrl: z.string().optional(),
});

function AdmissionForm() {
  const searchParams = useSearchParams();
  const preselectedCourseId = searchParams.get('course');
  const router = useRouter();
  const [isSuccess, setIsSuccess] = useState(false);

  const { data: courses } = useListCourses();
  const submitMutation = useSubmitAdmission();

  // Find course name if preselected
  const preselectedCourse = courses?.find((c: any) => c.id.toString() === preselectedCourseId);

  const form = useForm<z.infer<typeof admissionSchema>>({
    resolver: zodResolver(admissionSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      dob: "",
      gender: "",
      qualification: "",
      course: preselectedCourse ? preselectedCourse.name : "",
      address: "",
      photoUrl: "",
      documentUrl: "",
    },
  });

  function onSubmit(values: z.infer<typeof admissionSchema>) {
    submitMutation.mutate({
      data: {
        ...values,
        email: values.email || "no-email@example.com" // Backend requires email
      }
    }, {
      onSuccess: () => {
        setIsSuccess(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4">
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-lg border border-border max-w-lg text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-3xl font-heading font-bold text-foreground mb-4">Application Submitted!</h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Thank you for applying to Mahakali Computer Academy. Our team will review your application and contact you shortly.
          </p>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => router.push('/')} variant="outline" className="h-12 px-6">Return Home</Button>
            <Button onClick={() => router.push('/courses')} className="h-12 px-6">Explore More Courses</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20 bg-muted/20 min-h-screen">
      <div className="bg-sidebar py-12 text-center border-b-[6px] border-secondary">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-white mb-2">Admission Form</h1>
          <p className="text-sidebar-foreground/80 max-w-xl mx-auto">
            Fill out the form below to secure your seat.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-10 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-md border border-border overflow-hidden">
          
          <div className="p-6 md:p-10">
            <h2 className="text-2xl font-bold border-b border-border pb-4 mb-8">Personal Details</h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-semibold">Full Name (As per Aadhar)</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter full name" className="bg-muted/30" {...field} />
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
                        <FormLabel className="text-foreground font-semibold">WhatsApp / Mobile Number</FormLabel>
                        <FormControl>
                          <Input placeholder="+91" className="bg-muted/30" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-semibold">Email Address (Optional)</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="email@example.com" className="bg-muted/30" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dob"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-semibold">Date of Birth</FormLabel>
                        <FormControl>
                          <Input type="date" className="bg-muted/30" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-semibold">Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-muted/30">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="qualification"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground font-semibold">Highest Qualification</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-muted/30">
                              <SelectValue placeholder="Select qualification" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="8th Pass">8th Pass</SelectItem>
                            <SelectItem value="10th Pass">10th Pass</SelectItem>
                            <SelectItem value="12th Pass">12th Pass</SelectItem>
                            <SelectItem value="Graduate">Graduate</SelectItem>
                            <SelectItem value="Post Graduate">Post Graduate</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="border-t border-border pt-8 mt-8">
                  <h2 className="text-2xl font-bold border-b border-border pb-4 mb-8">Course & Address</h2>
                  
                  <div className="space-y-6">
                    <FormField
                      control={form.control}
                      name="course"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-foreground font-semibold">Select Course</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-muted/30 h-12 text-base">
                                <SelectValue placeholder="Which course do you want to join?" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="max-h-[300px]">
                              {courses?.map((course: any) => (
                                <SelectItem key={course.id} value={course.name}>
                                  {course.name} ({course.duration} {course.durationUnit})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-foreground font-semibold">Full Residential Address</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Include street, area, village/city, and pincode" className="bg-muted/30 min-h-[100px]" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="border-t border-border pt-8 mt-8">
                  <h2 className="text-2xl font-bold border-b border-border pb-4 mb-8">Documents (Optional)</h2>
                  <p className="text-sm text-muted-foreground mb-6">You can provide URLs to your documents now, or submit them physically at the center.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="photoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-foreground font-semibold">Passport Photo URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://..." className="bg-muted/30" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="documentUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-foreground font-semibold">Aadhar / ID Proof URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://..." className="bg-muted/30" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex gap-3 text-sm text-blue-800 mt-8">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-blue-600" />
                  <p>By submitting this form, I declare that all information provided is true and correct. I understand that admission is subject to verification of original documents.</p>
                </div>

                <Button 
                  type="submit" 
                  disabled={submitMutation.isPending}
                  className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 mt-8 shadow-md"
                >
                  {submitMutation.isPending ? (
                    <Loader2 className="w-6 h-6 animate-spin mr-2" />
                  ) : (
                    <ArrowRight className="w-6 h-6 mr-2" />
                  )}
                  Submit Application
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Admission() {
  return (
    <Suspense fallback={<div className="flex justify-center p-20">Loading...</div>}>
      <AdmissionForm />
    </Suspense>
  );
}
