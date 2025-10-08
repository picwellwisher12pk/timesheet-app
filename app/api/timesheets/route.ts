import { NextResponse } from 'next/server';
import { MOCK_TIMESHEETS } from '@/lib/mock-data';
import { v4 as uuidv4 } from 'uuid';

// In-memory store (replace with database in production)
let timesheets = [...MOCK_TIMESHEETS];

export async function GET() {
  try {
    return NextResponse.json(timesheets);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch timesheets' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const newTimesheet = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    timesheets.push(newTimesheet);
    return NextResponse.json(newTimesheet, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create timesheet' },
      { status: 500 }
    );
  }
}
