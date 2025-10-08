import { NextResponse } from 'next/server';
import { MOCK_TIMESHEETS } from '@/lib/mock-data';

// In-memory store (replace with database in production)
let timesheets = [...MOCK_TIMESHEETS];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const timesheet = timesheets.find(ts => ts.id === id);

    if (!timesheet) {
      return NextResponse.json(
        { error: 'Timesheet not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(timesheet);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch timesheet' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();
    const index = timesheets.findIndex(ts => ts.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: 'Timesheet not found' },
        { status: 404 }
      );
    }

    const updatedTimesheet = {
      ...timesheets[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    timesheets[index] = updatedTimesheet;
    return NextResponse.json(updatedTimesheet);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update timesheet' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const index = timesheets.findIndex(ts => ts.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: 'Timesheet not found' },
        { status: 404 }
      );
    }

    timesheets = timesheets.filter(ts => ts.id !== id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete timesheet' },
      { status: 500 }
    );
  }
}
