import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TimesheetEntry, CreateTimesheetRequest } from '@/types';

interface AddTimesheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingTimesheet?: TimesheetEntry | null;
}

export const AddTimesheetModal: React.FC<AddTimesheetModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editingTimesheet
}) => {
  const [formData, setFormData] = useState<CreateTimesheetRequest>({
    weekNumber: 1,
    dateRange: '',
    status: 'INCOMPLETE'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingTimesheet) {
      setFormData({
        weekNumber: editingTimesheet.weekNumber,
        dateRange: editingTimesheet.dateRange,
        status: editingTimesheet.status
      });
    } else {
      // Reset form for new entry
      setFormData({
        weekNumber: 1,
        dateRange: '',
        status: 'INCOMPLETE'
      });
    }
    setErrors({});
  }, [editingTimesheet, isOpen]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.weekNumber || formData.weekNumber < 1 || formData.weekNumber > 52) {
      newErrors.weekNumber = 'Week number must be between 1 and 52';
    }

    if (!formData.dateRange.trim()) {
      newErrors.dateRange = 'Date range is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      if (editingTimesheet) {
        const response = await fetch(`http://localhost:3001/timesheets/${editingTimesheet.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
        if (!response.ok) {
          throw new Error('Failed to update timesheet');
        }
      } else {
        const response = await fetch('http://localhost:3001/timesheets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
        if (!response.ok) {
          throw new Error('Failed to create timesheet');
        }
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save timesheet:', error);
      setErrors({ submit: 'Failed to save timesheet. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateTimesheetRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingTimesheet ? 'Edit Timesheet Entry' : 'Add New Entry'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="weekNumber">Week Number *</Label>
            <Input
              id="weekNumber"
              type="number"
              min="1"
              max="52"
              value={formData.weekNumber}
              onChange={(e) => handleInputChange('weekNumber', parseInt(e.target.value))}
              className={errors.weekNumber ? 'border-red-500' : ''}
            />
            {errors.weekNumber && (
              <div className="text-red-500 text-sm">{errors.weekNumber}</div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateRange">Date Range *</Label>
            <Input
              id="dateRange"
              type="text"
              placeholder="e.g., 1 - 5 January, 2024"
              value={formData.dateRange}
              onChange={(e) => handleInputChange('dateRange', e.target.value)}
              className={errors.dateRange ? 'border-red-500' : ''}
            />
            {errors.dateRange && (
              <div className="text-red-500 text-sm">{errors.dateRange}</div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value: any) => handleInputChange('status', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="INCOMPLETE">Incomplete</SelectItem>
                <SelectItem value="MISSING">Missing</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {errors.submit && (
            <div className="text-red-500 text-sm">{errors.submit}</div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isLoading ? 'Saving...' : (editingTimesheet ? 'Update' : 'Create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};