import { GET as getProjects } from '@/app/api/projects/route'
import { GET as getWorkTypes } from '@/app/api/work-types/route'

const createMockRequest = (method: string) => {
  return new Request(`http://localhost:3000/api`, {
    method,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Projects and Work Types API Routes', () => {
  describe('GET /api/projects', () => {
    it('returns list of projects', async () => {
      const request = createMockRequest('GET')
      const response = await getProjects(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBeGreaterThan(0)
      expect(typeof data[0]).toBe('string')
    })

    it('returns at least 8 project names', async () => {
      const request = createMockRequest('GET')
      const response = await getProjects(request)
      const data = await response.json()

      expect(data.length).toBeGreaterThanOrEqual(8)
    })

    it('returns unique project names', async () => {
      const request = createMockRequest('GET')
      const response = await getProjects(request)
      const data = await response.json()

      const uniqueProjects = new Set(data)
      expect(uniqueProjects.size).toBe(data.length)
    })
  })

  describe('GET /api/work-types', () => {
    it('returns list of work types', async () => {
      const request = createMockRequest('GET')
      const response = await getWorkTypes(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBeGreaterThan(0)
      expect(typeof data[0]).toBe('string')
    })

    it('returns at least 8 work types', async () => {
      const request = createMockRequest('GET')
      const response = await getWorkTypes(request)
      const data = await response.json()

      expect(data.length).toBeGreaterThanOrEqual(8)
    })

    it('includes common work types', async () => {
      const request = createMockRequest('GET')
      const response = await getWorkTypes(request)
      const data = await response.json()

      const expectedWorkTypes = ['Development', 'Testing', 'Code Review', 'Documentation']
      expectedWorkTypes.forEach(workType => {
        expect(data).toContain(workType)
      })
    })
  })
})
