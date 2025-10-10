import { GET, POST } from '@/app/api/timesheets/[id]/tasks/route'
import { PUT, DELETE } from '@/app/api/tasks/[id]/route'

const createMockRequest = (method: string, body?: any) => {
  return new Request(`http://localhost:3000/api/tasks`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
}

describe('Tasks API Routes', () => {
  describe('GET /api/timesheets/[id]/tasks', () => {
    it('returns tasks for specific timesheet', async () => {
      const request = createMockRequest('GET')
      const params = Promise.resolve({ id: '1' })
      const response = await GET(request, { params })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)

      if (data.length > 0) {
        expect(data[0]).toHaveProperty('id')
        expect(data[0]).toHaveProperty('timesheetId')
        expect(data[0]).toHaveProperty('date')
        expect(data[0]).toHaveProperty('projectName')
        expect(data[0]).toHaveProperty('workType')
        expect(data[0]).toHaveProperty('description')
        expect(data[0]).toHaveProperty('hours')
        expect(data[0].timesheetId).toBe(1)
      }
    })

    it('returns empty array for timesheet with no tasks', async () => {
      const request = createMockRequest('GET')
      const params = Promise.resolve({ id: '5' }) // Timesheet 5 has no tasks
      const response = await GET(request, { params })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBe(0)
    })
  })

  describe('POST /api/timesheets/[id]/tasks', () => {
    it('creates a new task with valid data', async () => {
      const newTask = {
        date: '2024-01-01',
        projectName: 'Test Project',
        workType: 'Development',
        description: 'Test task description',
        hours: 8,
      }

      const request = createMockRequest('POST', newTask)
      const params = Promise.resolve({ id: '1' })
      const response = await POST(request, { params })
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data).toHaveProperty('id')
      expect(data.timesheetId).toBe(1)
      expect(data.projectName).toBe(newTask.projectName)
      expect(data.workType).toBe(newTask.workType)
      expect(data.description).toBe(newTask.description)
      expect(data.hours).toBe(newTask.hours)
    })

    it('returns 400 for invalid task data', async () => {
      const invalidTask = {
        date: '2024-01-01',
        // Missing required fields
      }

      const request = createMockRequest('POST', invalidTask)
      const params = Promise.resolve({ id: '1' })
      const response = await POST(request, { params })

      expect(response.status).toBe(400)
    })
  })

  describe('PUT /api/tasks/[id]', () => {
    it('updates existing task', async () => {
      const updatedTask = {
        date: '2024-01-01',
        projectName: 'Updated Project',
        workType: 'Testing',
        description: 'Updated description',
        hours: 6,
      }

      const request = createMockRequest('PUT', updatedTask)
      const params = Promise.resolve({ id: '1' })
      const response = await PUT(request, { params })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.id).toBe(1)
      expect(data.projectName).toBe(updatedTask.projectName)
      expect(data.workType).toBe(updatedTask.workType)
      expect(data.description).toBe(updatedTask.description)
      expect(data.hours).toBe(updatedTask.hours)
    })

    it('returns 404 for non-existent task', async () => {
      const updatedTask = {
        date: '2024-01-01',
        projectName: 'Updated Project',
        workType: 'Testing',
        description: 'Updated description',
        hours: 6,
      }

      const request = createMockRequest('PUT', updatedTask)
      const params = Promise.resolve({ id: '9999' })
      const response = await PUT(request, { params })

      expect(response.status).toBe(404)
    })
  })

  describe('DELETE /api/tasks/[id]', () => {
    it('deletes task successfully', async () => {
      const request = createMockRequest('DELETE')
      const params = Promise.resolve({ id: '1' })
      const response = await DELETE(request, { params })

      expect(response.status).toBe(204)
    })

    it('returns 404 when deleting non-existent task', async () => {
      const request = createMockRequest('DELETE')
      const params = Promise.resolve({ id: '9999' })
      const response = await DELETE(request, { params })

      expect(response.status).toBe(404)
    })
  })
})
