import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const employees = await db.employee.findMany({
      include: {
        tasks: true,
      },
      orderBy: {
        name: 'asc',
      },
    })

    const employeesWithStats = employees.map(employee => {
      const totalTasks = employee.tasks.length
      const completedTasks = employee.tasks.filter(t => t.status === 'Completed').length
      const overdueTasks = employee.tasks.filter(t => t.status === 'Overdue').length
      const inProgressTasks = employee.tasks.filter(t => t.status === 'In Progress').length
      const totalProgress = employee.tasks.reduce((sum, t) => sum + t.progress, 0)
      const avgProgress = totalTasks > 0 ? Math.round(totalProgress / totalTasks) : 0

      return {
        ...employee,
        stats: {
          totalTasks,
          completedTasks,
          overdueTasks,
          inProgressTasks,
          avgProgress,
        },
      }
    })

    return NextResponse.json(employeesWithStats)
  } catch (error) {
    console.error('Error fetching employees:', error)
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, avatar, role, jobTitle } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 })
    }

    const employee = await db.employee.create({
      data: {
        name,
        email,
        avatar,
        role: role || 'Member',
        jobTitle,
      },
    })

    return NextResponse.json(employee, { status: 201 })
  } catch (error) {
    console.error('Error creating employee:', error)
    return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 })
  }
}
