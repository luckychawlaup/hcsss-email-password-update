"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { KeyRound, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import Link from 'next/link';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase/client";
import { SchoolLogo } from "@/components/school-logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  password: z.string().min(8, { message: "Password must be at least 8 characters long." }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export default function ResetPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenCheckStatus, setTokenCheckStatus] = useState<'checking' | 'valid' | 'invalid'>('checking');
  const { toast } = useToast();

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
            if(tokenCheckStatus === 'checking') {
              setTokenCheckStatus('valid');
              if (timeout) clearTimeout(timeout);
            }
        }
    });

    timeout = setTimeout(() => {
        if (tokenCheckStatus === 'checking') {
            setTokenCheckStatus('invalid');
        }
    }, 5000);

    return () => {
        subscription.unsubscribe();
        if (timeout) clearTimeout(timeout);
    };
  }, [tokenCheckStatus]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.updateUser({ password: values.password });
      if (error) throw error;
      setSubmitted(true);
      toast({
        title: "Success!",
        description: "Your password has been updated successfully.",
      });
    } catch (error: any) {
      setError(error.message || "Failed to update password. The link may be expired.");
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update password. The link may be expired.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  const renderContent = () => {
    switch (tokenCheckStatus) {
      case 'checking':
        return (
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Verifying reset link...</p>
          </div>
        );
      case 'invalid':
        return (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Invalid or Expired Link</AlertTitle>
            <AlertDescription>
              This password reset link is invalid or has expired. Please{' '}
              <Link href="/forgot-password" className="font-bold underline hover:text-destructive-foreground">
                request a new one
              </Link>.
            </AlertDescription>
          </Alert>
        );
      case 'valid':
        if (submitted) {
          return (
            <Alert className="border-green-500 bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300 dark:border-green-800">
              <CheckCircle className="h-4 w-4 !text-green-600 dark:!text-green-400" />
              <AlertTitle className="text-green-800 dark:text-green-300">Password Updated!</AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-400">Your password has been changed successfully.</AlertDescription>
            </Alert>
          );
        }
        return (
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>New Password</FormLabel>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <FormControl>
                                        <Input type="password" placeholder="••••••••" {...field} className="pl-10" />
                                    </FormControl>
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Confirm New Password</FormLabel>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <FormControl>
                                        <Input type="password" placeholder="••••••••" {...field} className="pl-10" />
                                    </FormControl>
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {error && (
                        <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Error</AlertTitle>
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 focus-visible:ring-accent" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Update Password
                    </Button>
                </form>
            </Form>
        );
    }
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-xl rounded-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <SchoolLogo className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="font-headline text-3xl text-primary">Hilton Convent School</CardTitle>
          <CardDescription className="pt-2">Set a new password for your account</CardDescription>
        </CardHeader>
        <CardContent>{renderContent()}</CardContent>
      </Card>
    </main>
  );
}
