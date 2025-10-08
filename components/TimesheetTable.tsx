import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TimesheetEntry } from '@/types';
import { DateRangePicker } from '@/components/DateRangePicker';
import { DateRange } from 'react-day-picker';
import { formatDateRange } from '@/lib/utils';
// Using Next.js API routes directly

interface TimesheetTableProps {
  onViewTimesheet: (timesheet: TimesheetEntry) => void;
  isAuthLoading?: boolean;
}

export const TimesheetTable: React.FC<TimesheetTableProps> = ({ onViewTimesheet, isAuthLoading = false }) => {
  const [timesheets, setTimesheets] = useState<TimesheetEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [date, setDate] = useState<DateRange | undefined>(undefined);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  useEffect(() => {
    loadTimesheets();
  }, []);

  const loadTimesheets = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/timesheets');
      if (!response.ok) {
        throw new Error('Failed to fetch timesheets');
      }
      const data = await response.json();
      setTimesheets(data);
    } catch (error) {
      console.error('Failed to load timesheets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      setIsLoading(true);
      // Create a new timesheet with default values
      const newTimesheet = {
        weekNumber: timesheets.length + 1,
        startDate: new Date().toISOString().split('T')[0], // Today's date
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
        totalHours: 0,
        status: 'DRAFT'
      };

      const response = await fetch('/api/timesheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTimesheet),
      });

      if (!response.ok) {
        throw new Error('Failed to create timesheet');
      }

      const createdTimesheet = await response.json();
      onViewTimesheet(createdTimesheet);
      // Refresh the timesheets list
      await loadTimesheets();
    } catch (error) {
      console.error('Failed to create timesheet:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this timesheet?')) {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/timesheets/${id}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete timesheet');
        }

        // Refresh the timesheets list
        await loadTimesheets();
      } catch (error) {
        console.error('Failed to delete timesheet:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleEdit = (timesheet: TimesheetEntry) => {
    onViewTimesheet(timesheet);
  };

  const handleView = (timesheet: TimesheetEntry) => {
    onViewTimesheet(timesheet);
  };

  const getStatusBadge = (timesheet: TimesheetEntry) => {
    // Determine status based on hours
    let status: 'COMPLETED' | 'INCOMPLETE' | 'MISSING' = 'MISSING';
    const totalHours = timesheet.totalHours || 0;

    if (totalHours === 40) {
      status = 'COMPLETED';
    } else if (totalHours > 0 && totalHours < 40) {
      status = 'INCOMPLETE';
    }

    const variants = {
      COMPLETED: { variant: 'secondary' as const, className: 'bg-green-100 text-green-800 hover:bg-green-100' },
      INCOMPLETE: { variant: 'secondary' as const, className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' },
      MISSING: { variant: 'secondary' as const, className: 'bg-red-100 text-red-800 hover:bg-red-100' }
    };

    const statusInfo = variants[status];

    return (
      <Badge
        variant={statusInfo.variant}
        className={statusInfo.className}
      >
        {status}
      </Badge>
    );
  };

  const getActionButton = (timesheet: TimesheetEntry) => {
    // Determine status based on hours (same logic as getStatusBadge)
    const totalHours = timesheet.totalHours || 0;
    let status: 'COMPLETED' | 'INCOMPLETE' | 'MISSING' = 'MISSING';

    if (totalHours === 40) {
      status = 'COMPLETED';
    } else if (totalHours > 0 && totalHours < 40) {
      status = 'INCOMPLETE';
    }

    if (status === 'MISSING') {
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleCreate()}
          className="text-blue-600 hover:text-blue-800"
        >
          Create
        </Button>
      );
    }

    if (status === 'INCOMPLETE') {
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleEdit(timesheet)}
          className="text-blue-600 hover:text-blue-800"
        >
          Update
        </Button>
      );
    }

    // Default to View for COMPLETED status
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleView(timesheet)}
        className="text-blue-600 hover:text-blue-800"
      >
        View
      </Button>
    );
  };

  // Filter timesheets
  const filteredTimesheets = timesheets.filter(timesheet => {
    // If status filter is 'all' or timesheet status matches the filter
    // Default to true if status is not set
    const statusMatch = statusFilter === 'all' ||
      !timesheet.status ||
      timesheet.status === statusFilter;

    // Filter by date range if date is set
    let dateMatch = true;
    if (date?.from && date?.to) {
      const startDate = new Date(timesheet.startDate);
      dateMatch = startDate >= date.from && startDate <= date.to;
    }

    return statusMatch && dateMatch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredTimesheets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTimesheets = filteredTimesheets.slice(startIndex, startIndex + itemsPerPage);

  const showLoading = isLoading || isAuthLoading;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-4 items-center">
          <DateRangePicker date={date} onDateChange={setDate} />
          <Select value={statusFilter} onValueChange={setStatusFilter} disabled={showLoading}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="INCOMPLETE">Incomplete</SelectItem>
              <SelectItem value="MISSING">Missing</SelectItem>
            </SelectContent>
          </Select>
        </div>

      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>WEEK #</TableHead>
              <TableHead>DATE</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className="text-right">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {showLoading ? (
              // Show skeleton rows while loading
              Array.from({ length: itemsPerPage }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  <TableCell>
                    <div className="h-4 w-12 bg-gray-200 rounded animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="h-6 w-24 bg-gray-200 rounded animate-pulse" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="h-8 w-16 bg-gray-200 rounded animate-pulse ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <>
                {paginatedTimesheets.map((timesheet) => (
                  <TableRow key={timesheet.id}>
                    <TableCell>{timesheet.weekNumber}</TableCell>
                    <TableCell>
                      <span className="text-gray-500">{formatDateRange(timesheet.startDate, timesheet.endDate)}</span>
                    </TableCell>
                    <TableCell>{getStatusBadge(timesheet)}</TableCell>
                    <TableCell className="text-right">
                      {getActionButton(timesheet)}
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedTimesheets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      No timesheets found. Create one to get started.
                    </TableCell>
                  </TableRow>
                )}
              </>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {filteredTimesheets.length > 0 && (
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            <Select
              value={itemsPerPage.toString()}
              onValueChange={(value) => setItemsPerPage(Number(value))}
            >
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Rows per page" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 per page</SelectItem>
                <SelectItem value="10">10 per page</SelectItem>
                <SelectItem value="20">20 per page</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center rounded-md border border-gray-300">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="rounded-r-none"
            >
              Previous
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(page)}
                className={`rounded-none ${currentPage === page ? "bg-gray-200" : ""}`}
              >
                {page}
              </Button>
            ))}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="rounded-l-none"
            >
              Next
            </Button>
          </div>
        </div>
      )}


    </div>
  );
};