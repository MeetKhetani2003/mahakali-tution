"use client";
export const dynamic = 'force-dynamic';

import React, { useState, useRef, Suspense, useEffect } from 'react';
import { Upload, ImageIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const admissionSchema = z.object({
  name: z.string().min(2, "Student Name is required"),
  fatherName: z.string().min(2, "Father Name is required"),
  motherName: z.string().min(2, "Mother Name is required"),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.string().min(1, "Gender is required"),
  phone: z.string().min(10, "Valid mobile number required"),
  whatsappNumber: z.string().min(10, "Valid WhatsApp number required"),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
  address: z.string().min(10, "Full address is required"),
  city: z.string().min(2, "City is required"),
  pincode: z.string().min(6, "Valid Pincode required"),
  course: z.string().min(1, "Please select a course"),
  qualification: z.string().min(1, "Qualification is required"),
  photoUrl: z.string().optional(),
});

function AdmissionForm() {
  const searchParams = useSearchParams();
  const preselectedCourseId = searchParams.get('course');
  const router = useRouter();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) setCourses(data);
      })
      .catch(console.error);
  }, []);

  const preselectedCourse = courses?.find((c: any) => c.id.toString() === preselectedCourseId);

  const form = useForm<z.infer<typeof admissionSchema>>({
    resolver: zodResolver(admissionSchema),
    defaultValues: {
      name: "",
      fatherName: "",
      motherName: "",
      dob: "",
      gender: "",
      phone: "",
      whatsappNumber: "",
      email: "",
      address: "",
      city: "",
      pincode: "",
      course: preselectedCourse ? preselectedCourse.id : "",
      qualification: "",
      photoUrl: "",
    },
  });

  // Update default course when courses load if preselected
  useEffect(() => {
    if (preselectedCourse) {
      form.setValue('course', preselectedCourse.id);
    }
  }, [preselectedCourse, form]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(values: z.infer<typeof admissionSchema>) {
    setIsPending(true);
    try {
      let photoUrl = '';

      // Upload photo to GridFS if selected
      if (photoFile) {
        const fileData = new FormData();
        fileData.append('file', photoFile);
        const uploadRes = await fetch('/api/upload/gridfs', { method: 'POST', body: fileData });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          photoUrl = '/api/images/' + uploadData.id;
        }
      }

      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          photoUrl: photoUrl || undefined,
          email: values.email || "no-email@example.com"
        })
      });
      
      if (!res.ok) throw new Error('Submission failed');
      
      setIsSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error(error);
      alert('Failed to submit application. Please try again.');
    } finally {
      setIsPending(false);
    }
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
      <div className="bg-[#1a237e] py-12 text-center border-b-[6px] border-[#D4AF37]">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-white mb-2">Admission Form</h1>
          <p className="text-blue-100 max-w-xl mx-auto">
            Fill out the form below with your complete details to secure your seat.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-10 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-md border border-border overflow-hidden">
          
          <div className="p-6 md:p-10">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                {/* Personal Details section */}
                <div>
                  <h2 className="text-2xl font-bold border-b border-border pb-4 mb-6">Personal Details</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Student Name *</FormLabel>
                        <FormControl><Input placeholder="Full Name" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="fatherName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Father Name *</FormLabel>
                        <FormControl><Input placeholder="Father's Name" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="motherName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Mother Name *</FormLabel>
                        <FormControl><Input placeholder="Mother's Name" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="dob" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Date of Birth *</FormLabel>
                        <FormControl><Input type="date" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="gender" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Gender *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger className="bg-muted/30"><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="qualification" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Highest Qualification *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger className="bg-muted/30"><SelectValue placeholder="Select qualification" /></SelectTrigger></FormControl>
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
                    )} />
                  </div>
                </div>

                {/* Contact & Address section */}
                <div className="border-t border-border pt-8">
                  <h2 className="text-2xl font-bold border-b border-border pb-4 mb-6">Contact & Address</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Mobile Number *</FormLabel>
                        <FormControl><Input placeholder="+91" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="whatsappNumber" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">WhatsApp Number *</FormLabel>
                        <FormControl><Input placeholder="+91" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="font-semibold">Email Address (Optional)</FormLabel>
                        <FormControl><Input type="email" placeholder="email@example.com" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="address" render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="font-semibold">Full Address *</FormLabel>
                        <FormControl><Textarea placeholder="Street, area, landmark" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="city" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">City *</FormLabel>
                        <FormControl><Input placeholder="City / Village" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="pincode" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Pincode *</FormLabel>
                        <FormControl><Input placeholder="385535" className="bg-muted/30" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Course Details section */}
                <div className="border-t border-border pt-8">
                  <h2 className="text-2xl font-bold border-b border-border pb-4 mb-6">Course Details & Photo</h2>
                  <div className="space-y-6">
                    <FormField control={form.control} name="course" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Select Course *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-muted/30 h-12">
                              <SelectValue placeholder="Which course do you want to join?" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {courses?.map((course: any) => (
                              <SelectItem key={course.id} value={course.id}>
                                {course.name} ({course.duration})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    
                    <div>
                      <label className="font-semibold text-sm block mb-2">Passport Size Photo (Optional)</label>
                      <div 
                        className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors bg-muted/30"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {photoPreview ? (
                          <div className="flex flex-col items-center gap-2">
                            <img src={photoPreview} alt="Preview" className="w-24 h-28 object-cover rounded border" />
                            <span className="text-xs text-muted-foreground">{photoFile?.name}</span>
                            <span className="text-xs text-primary">Click to change</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Upload className="w-8 h-8" />
                            <span className="text-sm font-medium">Click to upload passport photo</span>
                            <span className="text-xs">JPG, PNG (Max 5MB)</span>
                          </div>
                        )}
                        <input 
                          ref={fileInputRef}
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handlePhotoChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex gap-3 text-sm text-blue-800 mt-8">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-blue-600" />
                  <p>By submitting this form, I declare that all information provided is true and correct. I understand that admission is subject to verification of original documents.</p>
                </div>

                <Button 
                  type="submit" 
                  disabled={isPending}
                  className="w-full h-14 text-lg font-bold bg-[#1a237e] hover:bg-blue-900 mt-8 shadow-md"
                >
                  {isPending ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <ArrowRight className="w-6 h-6 mr-2" />}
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
    <Suspense fallback={<div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin" /></div>}>
      <AdmissionForm />
    </Suspense>
  );
}
