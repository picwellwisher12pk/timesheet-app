'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { TimesheetDetail } from '@/components/TimesheetDetail';
import { TimesheetEntry } from '@/types';
import { mockApi } from '@/lib/mock-api';

export default function TimesheetPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [timesheet, setTimesheet] = useState<TimesheetEntry | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    console.log('TimesheetPage mounted with ID:', id);

    useEffect(() => {
        const loadTimesheet = async () => {
            try {
                setIsLoading(true);
                console.log('Loading timesheet with ID:', id);
                const data = await mockApi.getTimesheet(id);
                console.log('Timesheet data:', data);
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

    if (!timesheet && !isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-gray-600">Timesheet not found</div>
            </div>
        );
    }

    // Show TimesheetDetail even while loading, it will handle its own loading state
    // Use a placeholder timesheet with the ID to allow the component to render
    const displayTimesheet = timesheet || {
        id: id,
        weekNumber: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        totalHours: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <TimesheetDetail timesheet={displayTimesheet} onBack={handleBack} isLoading={isLoading} />
        </div>
    );
}
