'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TimesheetTable } from '@/components/TimesheetTable';
import { TimesheetEntry } from '@/types';
import { Header } from './Header';

export const Dashboard: React.FC = () => {
  const router = useRouter();
  const { data: session, status } = useSession();

  const handleViewTimesheet = (timesheet: TimesheetEntry) => {
    router.push(`/timesheet/${timesheet.id}`);
  };

  // Redirect if not authenticated (handled by middleware, but as backup)
  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        <Card className="border-blue-200">
          <CardHeader>
            <CardTitle><span className="text-xl font-semibold">Your Timesheets</span></CardTitle>
          </CardHeader>
          <CardContent>
            <TimesheetTable
              onViewTimesheet={handleViewTimesheet}
              isAuthLoading={status === 'loading'}
            />
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
