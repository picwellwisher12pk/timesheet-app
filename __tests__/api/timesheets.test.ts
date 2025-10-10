import { GET, POST } from '@/app/api/timesheets/route'
import { GET as getById, DELETE as deleteTimesheet } from '@/app/api/timesheets/[id]/route'

// Mock Next.js request/response
const createMockRequest = (method: string, body?: any) => {
  return new Request('http://localhost:3000/api/timesheets', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
}

describe('Timesheets API Routes', () => {
  describe('GET /api/timesheets', () => {
    it('returns all timesheets', async () => {
      const request = createMockRequest('GET')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBeGreaterThan(0)
      expect(data[0]).toHaveProperty('id')
      expect(data[0]).toHaveProperty('weekStartDate')
      expect(data[0]).toHaveProperty('weekEndDate')
      expect(data[0]).toHaveProperty('totalHours')
      expect(data[0]).toHaveProperty('status')
    })

    it('returns timesheets with correct structure', async () => {
      const request = createMockRequest('GET')
      const response = await GET(request)
      const data = await response.json()

      const timesheet = data[0]
      expect(typeof timesheet.id).toBe('number')
      expect(typeof timesheet.weekStartDate).toBe('string')
      expect(typeof timesheet.weekEndDate).toBe('string')
      expect(typeof timesheet.totalHours).toBe('number')
      expect(['COMPLETED', 'INCOMPLETE', 'MISSING']).toContain(timesheet.status)
    })
  })

  describe('POST /api/timesheets', () => {
    it('creates a new timesheet with valid data', async () => {
      const newTimesheet = {
        weekStartDate: '2024-03-11',
        weekEndDate: '2024-03-15',
      }

      const request = createMockRequest('POST', newTimesheet)
      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data).toHaveProperty('id')
      expect(data.weekStartDate).toBe(newTimesheet.weekStartDate)
      expect(data.weekEndDate).toBe(newTimesheet.weekEndDate)
      expect(data.totalHours).toBe(0)
      expect(data.status).toBe('MISSING')
    })

    it('returns 400 for invalid data', async () => {
      const invalidTimesheet = {
        weekStartDate: 'invalid-date',
      }

      const request = createMockRequest('POST', invalidTimesheet)
      const response = await POST(request)

      expect(response.status).toBe(400)
    })
  })

  describe('GET /api/timesheets/[id]', () => {
    it('returns specific timesheet by ID', async () => {
      const request = createMockRequest('GET')
      const params = Promise.resolve({ id: '1' })
      const response = await getById(request, { params })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.id).toBe(1)
      expect(data).toHaveProperty('weekStartDate')
      expect(data).toHaveProperty('weekEndDate')
    })

    it('returns 404 for non-existent timesheet', async () => {
      const request = createMockRequest('GET')
      const params = Promise.resolve({ id: '9999' })
      const response = await getById(request, { params })

      expect(response.status).toBe(404)
    })
  })

  describe('DELETE /api/timesheets/[id]', () => {
    it('deletes timesheet successfully', async () => {
      const request = createMockRequest('DELETE')
      const params = Promise.resolve({ id: '1' })
      const response = await deleteTimesheet(request, { params })

      expect(response.status).toBe(204)
    })

    it('returns 404 when deleting non-existent timesheet', async () => {
      const request = createMockRequest('DELETE')
      const params = Promise.resolve({ id: '9999' })
      const response = await deleteTimesheet(request, { params })

      expect(response.status).toBe(404)
    })
  })
})
