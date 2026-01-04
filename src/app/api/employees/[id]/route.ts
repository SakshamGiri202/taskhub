import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const employee = await db.employee.findUnique({
      where: { id },
      include: {
        tasks: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    })

    if (!employee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 })
    }

    const totalTasks = employee.tasks.length
    const completedTasks = employee.tasks.filter(t => t.status === 'Completed').length
    const overdueTasks = employee.tasks.filter(t => t.status === 'Overdue').length
    const inProgressTasks = employee.tasks.filter(t => t.status === 'In Progress').length
    const avgProgress = totalTasks > 0
      ? Math.round(employee.tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks)
      : 0

    const employeeWithStats = {
      ...employee,
      stats: {
        totalTasks,
        completedTasks,
        overdueTasks,
        inProgressTasks,
        avgProgress,
      },
    }

    return NextResponse.json(employeeWithStats)
  } catch (error) {
    console.error('Error fetching employee:', error)
    return NextResponse.json({ error: 'Failed to fetch employee' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, email, avatar, role, jobTitle } = body

    const employee = await db.employee.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(avatar !== undefined && { avatar }),
        ...(role && { role }),
        ...(jobTitle !== undefined && { jobTitle }),
      },
    })

    return NextResponse.json(employee)
  } catch (error) {
    console.error('Error updating employee:', error)
    return NextResponse.json({ error: 'Failed to update employee' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.employee.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Employee deleted successfully' })
  } catch (error) {
    console.error('Error deleting employee:', error)
    return NextResponse.json({ error: 'Failed to delete employee' }, { status: 500 })
  }
}
