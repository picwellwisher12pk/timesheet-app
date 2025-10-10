import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AddTaskModal from '@/components/AddTaskModal'
import { Task } from '@/types'

const mockProjects = ['Project Alpha', 'Project Beta', 'Project Gamma']
const mockWorkTypes = ['Development', 'Testing', 'Code Review']

// Mock fetch for API calls
global.fetch = jest.fn()

describe('AddTaskModal Component', () => {
  const mockOnSave = jest.fn()
  const mockOnClose = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/projects')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockProjects),
        })
      }
      if (url.includes('/api/work-types')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockWorkTypes),
        })
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({}) })
    })
  })

  it('renders modal when open', () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/add task entry/i)).toBeInTheDocument()
  })

  it('does not render modal when closed', () => {
    render(
      <AddTaskModal
        isOpen={false}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('loads and displays project options from API', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    await waitFor(() => {
      const projectSelect = screen.getByRole('combobox', { name: /project/i })
      fireEvent.click(projectSelect)
    })

    await waitFor(() => {
      expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      expect(screen.getByText('Project Beta')).toBeInTheDocument()
      expect(screen.getByText('Project Gamma')).toBeInTheDocument()
    })
  })

  it('loads and displays work type options from API', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    await waitFor(() => {
      const workTypeSelect = screen.getByRole('combobox', { name: /type of work/i })
      fireEvent.click(workTypeSelect)
    })

    await waitFor(() => {
      expect(screen.getByText('Development')).toBeInTheDocument()
      expect(screen.getByText('Testing')).toBeInTheDocument()
      expect(screen.getByText('Code Review')).toBeInTheDocument()
    })
  })

  it('validates required fields', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    const submitButton = screen.getByRole('button', { name: /add entry/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/project is required/i)).toBeInTheDocument()
      expect(screen.getByText(/work type is required/i)).toBeInTheDocument()
      expect(screen.getByText(/description is required/i)).toBeInTheDocument()
    })
  })

  it('increments hours by 0.5 when + button is clicked', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    const incrementButton = screen.getByRole('button', { name: /\+/i })
    const hoursInput = screen.getByRole('spinbutton', { name: /hours/i })

    // Initial value should be 0
    expect(hoursInput).toHaveValue(0)

    fireEvent.click(incrementButton)

    await waitFor(() => {
      expect(hoursInput).toHaveValue(0.5)
    })
  })

  it('decrements hours by 0.5 when - button is clicked', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    const incrementButton = screen.getByRole('button', { name: /\+/i })
    const decrementButton = screen.getByRole('button', { name: /-/i })
    const hoursInput = screen.getByRole('spinbutton', { name: /hours/i })

    // Set to 2 hours
    fireEvent.click(incrementButton)
    fireEvent.click(incrementButton)
    fireEvent.click(incrementButton)
    fireEvent.click(incrementButton)

    await waitFor(() => {
      expect(hoursInput).toHaveValue(2)
    })

    fireEvent.click(decrementButton)

    await waitFor(() => {
      expect(hoursInput).toHaveValue(1.5)
    })
  })

  it('prevents hours from going below 0', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    const decrementButton = screen.getByRole('button', { name: /-/i })
    const hoursInput = screen.getByRole('spinbutton', { name: /hours/i })

    fireEvent.click(decrementButton)

    await waitFor(() => {
      expect(hoursInput).toHaveValue(0)
    })
  })

  it('prevents hours from exceeding 24', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    const hoursInput = screen.getByRole('spinbutton', { name: /hours/i })
    fireEvent.change(hoursInput, { target: { value: 25 } })

    await waitFor(() => {
      expect(screen.getByText(/hours cannot exceed 24/i)).toBeInTheDocument()
    })
  })

  it('submits form with valid data', async () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    // Fill in form
    await waitFor(() => {
      const projectSelect = screen.getByRole('combobox', { name: /project/i })
      fireEvent.change(projectSelect, { target: { value: 'Project Alpha' } })
    })

    const workTypeSelect = screen.getByRole('combobox', { name: /type of work/i })
    fireEvent.change(workTypeSelect, { target: { value: 'Development' } })

    const descriptionInput = screen.getByRole('textbox', { name: /description/i })
    fireEvent.change(descriptionInput, { target: { value: 'Implement feature X' } })

    const incrementButton = screen.getByRole('button', { name: /\+/i })
    // Set to 8 hours
    for (let i = 0; i < 16; i++) {
      fireEvent.click(incrementButton)
    }

    const submitButton = screen.getByRole('button', { name: /add entry/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith({
        timesheetId: 1,
        date: '2024-01-01',
        projectName: 'Project Alpha',
        workType: 'Development',
        description: 'Implement feature X',
        hours: 8,
      })
    })
  })

  it('pre-fills form when editing existing task', () => {
    const existingTask: Task = {
      id: 1,
      timesheetId: 1,
      date: '2024-01-01',
      projectName: 'Project Beta',
      workType: 'Testing',
      description: 'Write unit tests',
      hours: 6,
    }

    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
        task={existingTask}
      />
    )

    expect(screen.getByDisplayValue('Project Beta')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Testing')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Write unit tests')).toBeInTheDocument()
    expect(screen.getByDisplayValue('6')).toBeInTheDocument()
  })

  it('closes modal when cancel is clicked', () => {
    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    const cancelButton = screen.getByRole('button', { name: /cancel/i })
    fireEvent.click(cancelButton)

    expect(mockOnClose).toHaveBeenCalled()
  })

  it('disables submit button while submitting', async () => {
    const slowOnSave = jest.fn().mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    )

    render(
      <AddTaskModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={slowOnSave}
        timesheetId={1}
        date="2024-01-01"
      />
    )

    // Fill in minimum required fields
    const descriptionInput = screen.getByRole('textbox', { name: /description/i })
    fireEvent.change(descriptionInput, { target: { value: 'Test task' } })

    const submitButton = screen.getByRole('button', { name: /add entry/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(submitButton).toBeDisabled()
    })
  })
})
