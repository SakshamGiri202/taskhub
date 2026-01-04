import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const assigneeId = searchParams.get('assigneeId')

    const tasks = await db.task.findMany({
      where: {
        ...(status && { status }),
        ...(priority && { priority }),
        ...(assigneeId && { assigneeId }),
      },
      include: {
        assignee: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(tasks)
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, status, priority, progress, dueDate, subtaskCount, assigneeId } = body

    if (!title || !assigneeId) {
      return NextResponse.json({ error: 'Title and assignee are required' }, { status: 400 })
    }

    const task = await db.task.create({
      data: {
        title,
        description,
        status: status || 'Pending',
        priority: priority || 'Medium',
        progress: progress || 0,
        dueDate: dueDate ? new Date(dueDate) : null,
        subtaskCount: subtaskCount || 0,
        assigneeId,
      },
      include: {
        assignee: true,
      },
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error('Error creating task:', error)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}
