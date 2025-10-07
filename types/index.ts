export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
}

export interface TimesheetEntry {
  id: string;
  weekNumber: number;
  dateRange?: string;
  status?: 'COMPLETED' | 'INCOMPLETE' | 'MISSING';
  startDate: string;
  endDate: string;
  totalHours?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTimesheetRequest {
  weekNumber: number;
  dateRange: string;
  status: 'COMPLETED' | 'INCOMPLETE' | 'MISSING';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isLoading: boolean;
}

export interface Task {
  id: string;
  timesheetId: string;
  date: string;
  taskName: string;
  projectName: string;
  workType?: string;
  hours: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTaskRequest {
  timesheetId: string;
  date: string;
  taskName: string;
  projectName: string;
  workType?: string;
  hours: number;
}