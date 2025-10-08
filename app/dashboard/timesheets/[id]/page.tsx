'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { TimesheetDetail } from '@/components/TimesheetDetail';
import { TimesheetEntry } from '@/types';
import { mockApi } from '@/lib/mock-api';

export default function TimesheetDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [timesheet, setTimesheet] = useState<TimesheetEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTimesheet = async () => {
      try {
        setIsLoading(true);
        const data = await mockApi.getTimesheet(id as string);
        setTimesheet(data);
      } catch (error) {
        console.error('Failed to load timesheet:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      loadTimesheet();
    }
  }, [id]);

  const handleBack = () => {
    router.push('/dashboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading timesheet...</div>
      </div>
    );
  }

  if (!timesheet) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Timesheet not found</div>
      </div>
    );
  }

  return <TimesheetDetail timesheet={timesheet} onBack={handleBack} />;
}
