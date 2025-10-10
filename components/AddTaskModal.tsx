import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Task, CreateTaskRequest } from '@/types';
import { mockApi } from '@/lib/mock-api';
import { Info, Minus, Plus } from 'lucide-react';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingTask?: Task | null;
  timesheetId: string;
  selectedDate: string;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editingTask,
  timesheetId,
  selectedDate
}) => {
  const [formData, setFormData] = useState<CreateTaskRequest>({
    timesheetId: timesheetId,
    date: selectedDate,
    taskName: '',
    projectName: '',
    workType: '',
    hours: 0
  });
  const [projects, setProjects] = useState<string[]>([]);
  const [workTypes, setWorkTypes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        const [projectsData, workTypesData] = await Promise.all([
          fetch('/api/projects').then(res => res.json()),
          fetch('/api/work-types').then(res => res.json())
        ]);
        setProjects(projectsData);
        setWorkTypes(workTypesData);
      } catch (error) {
        console.error('Failed to load dropdown data:', error);
      }
    };
    loadDropdownData();
  }, []);

  useEffect(() => {
    if (editingTask) {
      setFormData({
        timesheetId: editingTask.timesheetId,
        date: editingTask.date,
        taskName: editingTask.taskName,
        projectName: editingTask.projectName,
        workType: editingTask.workType,
        hours: editingTask.hours
      });
    } else {
      setFormData({
        timesheetId: timesheetId,
        date: selectedDate,
        taskName: '',
        projectName: '',
        workType: '',
        hours: 0
      });
    }
    setErrors({});
  }, [editingTask, isOpen, timesheetId, selectedDate]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.taskName.trim()) {
      newErrors.taskName = 'Task description is required';
    }

    if (!formData.projectName) {
      newErrors.projectName = 'Project name is required';
    }

    if (!formData.workType) {
      newErrors.workType = 'Type of work is required';
    }

    if (!formData.hours || formData.hours <= 0 || formData.hours > 24) {
      newErrors.hours = 'Hours must be between 0 and 24';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const incrementHours = () => {
    setFormData(prev => ({ ...prev, hours: Math.min(prev.hours + 0.5, 24) }));
  };

  const decrementHours = () => {
    setFormData(prev => ({ ...prev, hours: Math.max(prev.hours - 0.5, 0) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      if (editingTask) {
        await mockApi.updateTask(editingTask.id, formData);
      } else {
        await mockApi.createTask(formData);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save task:', error);
      setErrors({ submit: 'Failed to save task. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateTaskRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editingTask ? 'Edit Task' : 'Add New Task'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="projectName" className="flex items-center gap-2">
              Project Name *
              <Info className="w-4 h-4 text-gray-400" />
            </Label>
            <Select
              value={formData.projectName}
              onValueChange={(value) => handleInputChange('projectName', value)}
            >
              <SelectTrigger className={errors.projectName ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project} value={project}>
                    {project}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.projectName && (
              <div className="text-red-500 text-sm">{errors.projectName}</div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="workType" className="flex items-center gap-2">
              Type of work *
              <Info className="w-4 h-4 text-gray-400" />
            </Label>
            <Select
              value={formData.workType}
              onValueChange={(value) => handleInputChange('workType', value)}
            >
              <SelectTrigger className={errors.workType ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select type of work" />
              </SelectTrigger>
              <SelectContent>
                {workTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.workType && (
              <div className="text-red-500 text-sm">{errors.workType}</div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="taskName">Task description *</Label>
            <Textarea
              id="taskName"
              placeholder="Write text here ..."
              value={formData.taskName}
              onChange={(e) => handleInputChange('taskName', e.target.value)}
              className={errors.taskName ? 'border-red-500' : ''}
              rows={4}
            />
            <p className="text-sm text-muted-foreground">A note for extra info</p>
            {errors.taskName && (
              <div className="text-red-500 text-sm">{errors.taskName}</div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="hours">Hours *</Label>
            <div className="flex items-center w-fit">
              <Button
                type="button"
                variant="outline"
                onClick={decrementHours}
                disabled={formData.hours <= 0}
                className="h-10 rounded-r-none border-r-0 px-3 bg-gray-100 hover:bg-gray-200"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <Input
                id="hours"
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={formData.hours}
                onChange={(e) => handleInputChange('hours', parseFloat(e.target.value) || 0)}
                className={`text-center rounded-none border-x h-10 w-16 ${errors.hours ? 'border-red-500' : ''}`}
              />
              <Button
                type="button"
                variant="outline"
                onClick={incrementHours}
                disabled={formData.hours >= 24}
                className="h-10 rounded-l-none border-l-0 px-3 bg-gray-100 hover:bg-gray-200"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {errors.hours && (
              <div className="text-red-500 text-sm">{errors.hours}</div>
            )}
          </div>

          {errors.submit && (
            <div className="text-red-500 text-sm">{errors.submit}</div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
            >
              {isLoading ? 'Saving...' : 'Add Entry'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
