import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Mock projects
const MOCK_PROJECTS = [
  'Project Alpha',
  'Project Beta',
  'Project Gamma',
  'Project Delta',
  'Project Epsilon',
  'Project Zeta',
  'Project Eta',
  'Project Name',
];

export async function GET() {
  return NextResponse.json(MOCK_PROJECTS);
}
