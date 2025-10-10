import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import TimesheetTable from '@/components/TimesheetTable'
import { TimesheetEntry } from '@/types'

const mockTimesheets: TimesheetEntry[] = [
  {
    id: 1,
    weekStartDate: '2024-01-01',
    weekEndDate: '2024-01-05',
    totalHours: 40,
    status: 'COMPLETED',
  },
  {
    id: 2,
    weekStartDate: '2024-01-08',
    weekEndDate: '2024-01-12',
    totalHours: 25,
    status: 'INCOMPLETE',
  },
  {
    id: 3,
    weekStartDate: '2024-01-15',
    weekEndDate: '2024-01-19',
    totalHours: 0,
    status: 'MISSING',
  },
]

describe('TimesheetTable Component', () => {
  it('renders timesheet table with correct data', () => {
    render(<TimesheetTable timesheets={mockTimesheets} />)

    expect(screen.getByText('Week 1')).toBeInTheDocument()
    expect(screen.getByText('Week 2')).toBeInTheDocument()
    expect(screen.getByText('Week 3')).toBeInTheDocument()
  })

  it('displays status badges with correct colors', () => {
    render(<TimesheetTable timesheets={mockTimesheets} />)

    const completedBadge = screen.getByText('COMPLETED')
    const incompleteBadge = screen.getByText('INCOMPLETE')
    const missingBadge = screen.getByText('MISSING')

    expect(completedBadge).toBeInTheDocument()
    expect(incompleteBadge).toBeInTheDocument()
    expect(missingBadge).toBeInTheDocument()

    // Check if badges have correct styling classes
    expect(completedBadge).toHaveClass('bg-green-100')
    expect(incompleteBadge).toHaveClass('bg-yellow-100')
    expect(missingBadge).toHaveClass('bg-red-100')
  })

  it('shows correct action buttons based on status', () => {
    render(<TimesheetTable timesheets={mockTimesheets} />)

    // COMPLETED should show View button
    const viewButtons = screen.getAllByText('View')
    expect(viewButtons).toHaveLength(1)

    // INCOMPLETE should show Update button
    const updateButtons = screen.getAllByText('Update')
    expect(updateButtons).toHaveLength(1)

    // MISSING should show Create button
    const createButtons = screen.getAllByText('Create')
    expect(createButtons).toHaveLength(1)
  })

  it('displays progress bars for timesheets', () => {
    render(<TimesheetTable timesheets={mockTimesheets} />)

    const progressBars = screen.getAllByRole('progressbar')
    expect(progressBars.length).toBeGreaterThan(0)
  })

  it('shows skeleton loading state when loading', () => {
    render(<TimesheetTable timesheets={[]} isLoading={true} />)

    const skeletons = screen.getAllByTestId('skeleton-row')
    expect(skeletons).toHaveLength(5) // Default skeleton rows
  })

  it('displays "No timesheets found" when empty', () => {
    render(<TimesheetTable timesheets={[]} isLoading={false} />)

    expect(screen.getByText(/no timesheets found/i)).toBeInTheDocument()
  })

  it('filters timesheets by status', async () => {
    render(<TimesheetTable timesheets={mockTimesheets} />)

    const statusFilter = screen.getByRole('combobox', { name: /status/i })
    fireEvent.change(statusFilter, { target: { value: 'COMPLETED' } })

    await waitFor(() => {
      expect(screen.queryByText('Week 2')).not.toBeInTheDocument()
      expect(screen.queryByText('Week 3')).not.toBeInTheDocument()
      expect(screen.getByText('Week 1')).toBeInTheDocument()
    })
  })

  it('paginates timesheets correctly', () => {
    const manyTimesheets = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      weekStartDate: `2024-01-${i + 1}`,
      weekEndDate: `2024-01-${i + 5}`,
      totalHours: 40,
      status: 'COMPLETED' as const,
    }))

    render(<TimesheetTable timesheets={manyTimesheets} />)

    // Check first page shows 5 items (default)
    expect(screen.getByText('Week 1')).toBeInTheDocument()
    expect(screen.getByText('Week 5')).toBeInTheDocument()

    // Click next page
    const nextButton = screen.getByRole('button', { name: /next/i })
    fireEvent.click(nextButton)

    // Check second page shows next items
    expect(screen.getByText('Week 6')).toBeInTheDocument()
  })

  it('changes rows per page', async () => {
    const manyTimesheets = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      weekStartDate: `2024-01-${i + 1}`,
      weekEndDate: `2024-01-${i + 5}`,
      totalHours: 40,
      status: 'COMPLETED' as const,
    }))

    render(<TimesheetTable timesheets={manyTimesheets} />)

    const rowsPerPageSelect = screen.getByRole('combobox', { name: /rows per page/i })
    fireEvent.change(rowsPerPageSelect, { target: { value: '10' } })

    await waitFor(() => {
      expect(screen.getByText('Week 10')).toBeInTheDocument()
    })
  })

  it('disables filter dropdown during loading', () => {
    render(<TimesheetTable timesheets={[]} isLoading={true} />)

    const statusFilter = screen.getByRole('combobox', { name: /status/i })
    expect(statusFilter).toBeDisabled()
  })

  it('navigates to timesheet detail on View button click', () => {
    const mockRouter = require('next/navigation').useRouter()
    render(<TimesheetTable timesheets={mockTimesheets} />)

    const viewButton = screen.getByText('View')
    fireEvent.click(viewButton)

    expect(mockRouter().push).toHaveBeenCalledWith('/timesheet/1')
  })
})
