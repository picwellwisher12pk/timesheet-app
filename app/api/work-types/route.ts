import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Mock work types
const MOCK_WORK_TYPES = [
  'Development',
  'Design',
  'Testing',
  'Documentation',
  'Code Review',
  'Meeting',
  'Research',
  'Bug Fix',
];

export async function GET() {
  return NextResponse.json(MOCK_WORK_TYPES);
}
