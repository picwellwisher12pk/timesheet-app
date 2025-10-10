import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import TimesheetDetail from '@/components/TimesheetDetail'
import { Task } from '@/types'

const mockTimesheet = {
  id: 1,
  weekStartDate: '2024-01-01',
  weekEndDate: '2024-01-05',
  totalHours: 32,
  status: 'INCOMPLETE' as const,
}

const mockTasks: Task[] = [
  {
    id: 1,
    timesheetId: 1,
    date: '2024-01-01',
    projectName: 'Project Alpha',
    workType: 'Development',
    description: 'Implement feature X',
    hours: 8,
  },
  {
    id: 2,
    timesheetId: 1,
    date: '2024-01-02',
    projectName: 'Project Beta',
    workType: 'Code Review',
    description: 'Review PR #123',
    hours: 4,
  },
  {
    id: 3,
    timesheetId: 1,
    date: '2024-01-01',
    projectName: 'Project Gamma',
    workType: 'Testing',
    description: 'Write unit tests',
    hours: 6,
  },
]

describe('TimesheetDetail Component', () => {
  const mockOnTaskAdded = jest.fn()
  const mockOnTaskUpdated = jest.fn()
  const mockOnTaskDeleted = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders timesheet detail with week dates', () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    // Check if all weekday dates are displayed
    expect(screen.getByText(/mon/i)).toBeInTheDocument()
    expect(screen.getByText(/tue/i)).toBeInTheDocument()
    expect(screen.getByText(/wed/i)).toBeInTheDocument()
    expect(screen.getByText(/thu/i)).toBeInTheDocument()
    expect(screen.getByText(/fri/i)).toBeInTheDocument()
  })

  it('displays progress bar with correct percentage', () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    // 32 hours out of 40 = 80%
    expect(screen.getByText('80%')).toBeInTheDocument()
  })

  it('shows progress bar tooltip on hover', async () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    const progressBar = screen.getByRole('progressbar')
    fireEvent.mouseEnter(progressBar)

    await waitFor(() => {
      expect(screen.getByText('32/40 hrs')).toBeInTheDocument()
    })
  })

  it('groups tasks by date correctly', () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    // Jan 1 should have 2 tasks (id 1 and 3)
    const jan1Tasks = screen.getAllByText(/Project (Alpha|Gamma)/)
    expect(jan1Tasks).toHaveLength(2)

    // Jan 2 should have 1 task (id 2)
    expect(screen.getByText('Project Beta')).toBeInTheDocument()
  })

  it('displays task information correctly', () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    expect(screen.getByText('Project Alpha')).toBeInTheDocument()
    expect(screen.getByText('Development')).toBeInTheDocument()
    expect(screen.getByText('Implement feature X')).toBeInTheDocument()
    expect(screen.getByText('8 hrs')).toBeInTheDocument()
  })

  it('shows "Add new task" button for each day', () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    const addTaskButtons = screen.getAllByText(/add new task/i)
    expect(addTaskButtons).toHaveLength(5) // 5 weekdays
  })

  it('opens add task modal when "Add new task" is clicked', async () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    const addTaskButton = screen.getAllByText(/add new task/i)[0]
    fireEvent.click(addTaskButton)

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByText(/add task entry/i)).toBeInTheDocument()
    })
  })

  it('opens edit modal when edit option is clicked', async () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    // Click more options menu
    const moreButtons = screen.getAllByRole('button', { name: /more/i })
    fireEvent.click(moreButtons[0])

    // Click edit option
    const editButton = screen.getByText(/edit/i)
    fireEvent.click(editButton)

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Implement feature X')).toBeInTheDocument()
    })
  })

  it('shows delete confirmation when delete is clicked', async () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    // Click more options menu
    const moreButtons = screen.getAllByRole('button', { name: /more/i })
    fireEvent.click(moreButtons[0])

    // Click delete option
    const deleteButton = screen.getByText(/delete/i)
    fireEvent.click(deleteButton)

    await waitFor(() => {
      expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
      expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument()
    })
  })

  it('calls onTaskDeleted when delete is confirmed', async () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    // Click more options menu
    const moreButtons = screen.getAllByRole('button', { name: /more/i })
    fireEvent.click(moreButtons[0])

    // Click delete option
    const deleteButton = screen.getByText(/delete/i)
    fireEvent.click(deleteButton)

    // Confirm deletion
    await waitFor(() => {
      const confirmButton = screen.getByRole('button', { name: /confirm/i })
      fireEvent.click(confirmButton)
    })

    expect(mockOnTaskDeleted).toHaveBeenCalledWith(1)
  })

  it('shows skeleton loading state', () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={[]}
        isLoading={true}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    const skeletons = screen.getAllByTestId('skeleton-task')
    expect(skeletons.length).toBeGreaterThan(0)
  })

  it('displays Back button and navigates to dashboard', () => {
    const mockRouter = require('next/navigation').useRouter()
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    const backButton = screen.getByText(/back to timesheets/i)
    expect(backButton).toBeInTheDocument()

    fireEvent.click(backButton)
    expect(mockRouter().push).toHaveBeenCalledWith('/dashboard')
  })

  it('shows no tasks message for days without tasks', () => {
    render(
      <TimesheetDetail
        timesheet={mockTimesheet}
        tasks={mockTasks}
        onTaskAdded={mockOnTaskAdded}
        onTaskUpdated={mockOnTaskUpdated}
        onTaskDeleted={mockOnTaskDeleted}
      />
    )

    // Wednesday, Thursday, Friday should have no tasks
    const noTasksMessages = screen.getAllByText(/no tasks for this day/i)
    expect(noTasksMessages).toHaveLength(3)
  })
})
