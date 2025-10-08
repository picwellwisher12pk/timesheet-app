import { NextResponse } from 'next/server';
import { MOCK_TASKS } from '@/lib/mock-data';
import { v4 as uuidv4 } from 'uuid';

// In-memory store (replace with database in production)
let tasks = [...MOCK_TASKS];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const timesheetTasks = tasks.filter(task => task.timesheetId === id);
    return NextResponse.json(timesheetTasks);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();
    const newTask = {
      ...data,
      id: uuidv4(),
      timesheetId: id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    tasks.push(newTask);
    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}
