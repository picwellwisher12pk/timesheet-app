import { Task, CreateTaskRequest, TimesheetEntry } from '../types';

// Use relative URL for API calls to work in both browser and server components
const API_BASE_URL = ''; // Use relative URLs

export const mockApi = {
  async getTimesheets(): Promise<TimesheetEntry[]> {
    const response = await fetch(`${API_BASE_URL}/api/timesheets`);
    if (!response.ok) {
      throw new Error('Failed to fetch timesheets');
    }
    return response.json();
  },

  async getTimesheet(id: string): Promise<TimesheetEntry> {
    const response = await fetch(`${API_BASE_URL}/api/timesheets/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch timesheet');
    }
    return response.json();
  },

  async getTasks(timesheetId: string): Promise<Task[]> {
    const response = await fetch(`${API_BASE_URL}/api/timesheets/${timesheetId}/tasks`);
    if (!response.ok) {
      throw new Error('Failed to fetch tasks');
    }
    return response.json();
  },

  async createTask(data: CreateTaskRequest): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/api/timesheets/${data.timesheetId}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Failed to create task');
    }
    return response.json();
  },

  async updateTask(taskId: string, data: CreateTaskRequest): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/api/timesheets/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Failed to update task');
    }
    return response.json();
  },

  async deleteTask(taskId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete task');
    }
  },
};
