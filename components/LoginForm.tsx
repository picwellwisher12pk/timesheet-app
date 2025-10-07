'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

export const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const handleFillCredentials = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setEmailError('');
    setPasswordError('');
    setError('');
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setEmailError('Email is required');
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setPasswordError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleEmailBlur = () => {
    if (email) validateEmail(email);
  };

  const handlePasswordBlur = () => {
    if (password) validatePassword(password);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailError('');
    setPasswordError('');

    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid email or password');
      } else if (result?.ok) {
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Login form */}
      <div className="flex-1 flex items-center justify-center sm:p-8 bg-white w-full">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl mb-2 font-bold">Welcome back</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                  if (error) setError('');
                }}
                onBlur={handleEmailBlur}
                placeholder="Enter email..."
                required
                className={`w-full ${(emailError || error) ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                aria-invalid={!!emailError || !!error}
                aria-describedby={emailError ? 'email-error' : undefined}
              />
              {emailError && (
                <p id="email-error" className="text-sm text-red-500">
                  {emailError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                  if (error) setError('');
                }}
                onBlur={handlePasswordBlur}
                placeholder="Enter password..."
                required
                className={`w-full ${(passwordError || error) ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                aria-invalid={!!passwordError || !!error}
                aria-describedby={passwordError ? 'password-error' : undefined}
              />
              {passwordError && (
                <p id="password-error" className="text-sm text-red-500">
                  {passwordError}
                </p>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked === true)}
              />
              <Label htmlFor="remember" className="text-sm">Remember me</Label>
            </div>

            {error && (
              <div className="text-red-500 text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <div className="text-sm text-gray-500">
            Demo credentials:
            <button
              type="button"
              onClick={() => handleFillCredentials('john.doe@example.com', 'password123')}
              className="ml-1 text-blue-600 hover:underline font-medium"
            >
              john.doe@example.com
            </button>
            {' / '}
            <button
              type="button"
              onClick={() => handleFillCredentials('john.doe@example.com', 'password123')}
              className="text-blue-600 hover:underline font-medium"
            >
              password123
            </button>
          </div>
        </div>
      </div>

      {/* Right side - Brand section - Hidden on mobile, visible on md screens and up */}
      <div className="hidden md:flex flex-1 bg-blue-600 items-center justify-center text-white relative">
        <div className="w-full h-full flex items-center justify-center p-6 md:p-8 lg:p-12">
          <div className="max-w-md mx-auto w-full space-y-4 md:space-y-6">
            <h1 className="text-2xl md:text-3xl font-bold">ticktock</h1>
            <p className="text-sm md:text-base leading-relaxed">
              Introducing ticktock, our cutting-edge timesheet web application designed
              to revolutionize how you manage employee work hours. With ticktock, you
              can effortlessly track and monitor employee attendance and productivity
              from anywhere, anytime, using any internet-connected device.
            </p>
          </div>
        </div>
        <div className="absolute bottom-4 right-4 text-xs opacity-80">
          © 2024 tentwenty
        </div>
      </div>
    </div>
  );
};
