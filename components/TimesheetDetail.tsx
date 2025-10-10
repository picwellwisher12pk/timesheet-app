'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { TimesheetEntry, Task } from '@/types';
import { mockApi } from '@/lib/mock-api';
import { ChevronLeft, MoreVertical, Plus } from 'lucide-react';
import { AddTaskModal } from '@/components/AddTaskModal';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { Header } from '@/components/Header';

interface TimesheetDetailProps {
    timesheet: TimesheetEntry;
    onBack: () => void;
    isLoading?: boolean;
}

export const TimesheetDetail: React.FC<TimesheetDetailProps> = ({ timesheet, onBack, isLoading: parentLoading = false }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoadingTasks, setIsLoadingTasks] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    useEffect(() => {
        loadTasks();
    }, [timesheet.id]);

    const loadTasks = async () => {
        try {
            setIsLoadingTasks(true);
            const data = await mockApi.getTasks(timesheet.id);
            setTasks(data);
        } catch (error) {
            console.error('Failed to load tasks:', error);
        } finally {
            setIsLoadingTasks(false);
        }
    };

    const handleAddTask = (date: string) => {
        setSelectedDate(date);
        setEditingTask(null);
        setIsModalOpen(true);
    };

    const handleEditTask = (task: Task) => {
        setEditingTask(task);
        setSelectedDate(task.date);
        setIsModalOpen(true);
    };

    const handleDeleteTask = async (taskId: string) => {
        try {
            await mockApi.deleteTask(taskId);
            loadTasks();
        } catch (error) {
            console.error('Failed to delete task:', error);
        }
    };

    const handleModalSuccess = () => {
        setIsModalOpen(false);
        setEditingTask(null);
        setSelectedDate(null);
        loadTasks();
    };

    // Parse date range to get individual dates
    const getWeekDates = () => {
        const dates: { date: string; label: string }[] = [];
        const start = new Date(timesheet.startDate);
        const end = new Date(timesheet.endDate);

        // Generate dates for each day in the range
        const currentDate = new Date(start);
        while (currentDate <= end) {
            const dateStr = currentDate.toISOString().split('T')[0];
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const label = `${monthNames[currentDate.getMonth()]} ${currentDate.getDate()}`;

            dates.push({
                date: dateStr,
                label: label
            });

            // Move to next day
            currentDate.setDate(currentDate.getDate() + 1);
        }

        return dates;
    };

    const weekDates = getWeekDates();

    // Group tasks by date
    const tasksByDate = tasks.reduce((acc, task) => {
        if (!acc[task.date]) {
            acc[task.date] = [];
        }
        acc[task.date].push(task);
        return acc;
    }, {} as Record<string, Task[]>);

    // Calculate total hours
    const totalHours = tasks.reduce((sum, task) => sum + task.hours, 0);
    const targetHours = 40;
    const progressPercentage = (totalHours / targetHours) * 100;

    // Combined loading state
    const isLoading = parentLoading || isLoadingTasks;

    return (
        <>
            <Header />

            <main className="max-w-7xl mx-auto p-6">
                <div className="space-y-6">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onBack}
                            className="text-blue-600 hover:text-blue-800"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Back to Timesheets
                        </Button>
                    </div>

                    <Card className="border-blue-200">
                        <CardContent className="pt-6">
                            <div className="space-y-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h2 className="text-2xl mb-4 font-semibold">This week's timesheet</h2>
                                        <p className="text-sm text-muted-foreground">
                                            {new Date(timesheet.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(timesheet.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </p>
                                    </div>
                                    <div className="w-32">
                                        {isLoading ? (
                                            <div className="space-y-2">
                                                <div className="h-3 w-16 bg-gray-200 rounded animate-pulse ml-auto" />
                                                <div className="h-2 w-32 bg-gray-200 rounded-full animate-pulse" />
                                            </div>
                                        ) : (
                                            <Progress
                                                value={progressPercentage}
                                                showPercentage={true}
                                                tooltipContent={`${totalHours}/${targetHours} hrs`}
                                                className="h-2"
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    {isLoading ? (
                                        // Show skeleton loading for each day
                                        weekDates.map(({ date, label }) => (
                                            <div key={date} className="space-y-3">
                                                <div className="flex items-start gap-6">
                                                    <div className="w-16 pt-2 shrink-0">
                                                        <p className="text-sm">{label}</p>
                                                    </div>
                                                    <div className="flex-1 space-y-2">
                                                        {/* Skeleton task cards */}
                                                        {[1, 2].map((i) => (
                                                            <div
                                                                key={i}
                                                                className="flex items-center justify-between p-3 border rounded-lg"
                                                            >
                                                                <div className="flex-1">
                                                                    <div className="h-4 w-48 bg-gray-200 rounded animate-pulse" />
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="h-4 w-12 bg-gray-200 rounded animate-pulse" />
                                                                    <div className="h-6 w-24 bg-gray-200 rounded animate-pulse" />
                                                                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {/* Skeleton add button */}
                                                        <div className="w-full border border-dashed border-gray-300 rounded p-3">
                                                            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mx-auto" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        weekDates.map(({ date, label }) => (
                                            <div key={date} className="space-y-3">
                                                <div className="flex items-start gap-6">
                                                    <div className="w-16 pt-2 shrink-0">
                                                        <p className="text-sm font-semibold">{label}</p>
                                                    </div>
                                                    <div className="flex-1 space-y-2">
                                                        {tasksByDate[date]?.map((task) => (
                                                            <div
                                                                key={task.id}
                                                                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                                                            >
                                                                <div className="flex-1">
                                                                    <p>{task.taskName}</p>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-sm text-muted-foreground">{task.hours} hrs</span>
                                                                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                                                                        {task.projectName}
                                                                    </Badge>
                                                                    <DropdownMenu>
                                                                        <DropdownMenuTrigger asChild>
                                                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                                                <MoreVertical className="w-4 h-4" />
                                                                            </Button>
                                                                        </DropdownMenuTrigger>
                                                                        <DropdownMenuContent align="end">
                                                                            <DropdownMenuItem onClick={() => handleEditTask(task)}>
                                                                                Edit
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem
                                                                                onClick={() => handleDeleteTask(task.id)}
                                                                                className="text-destructive"
                                                                            >
                                                                                Delete
                                                                            </DropdownMenuItem>
                                                                        </DropdownMenuContent>
                                                                    </DropdownMenu>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleAddTask(date)}
                                                            className="w-full text-gray-400 hover:text-blue-600 hover:bg-blue-50 border border-dashed border-gray-300 hover:border-blue-600 py-4 "
                                                        >
                                                            <Plus className="w-4 h-4 mr-2" />
                                                            Add new task
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <AddTaskModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleModalSuccess}
                    editingTask={editingTask}
                    timesheetId={timesheet.id}
                    selectedDate={selectedDate || ''}
                />
            </main>
        </>
    );
};
