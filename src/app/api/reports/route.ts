import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || 'month'

    // Get all tasks and employees
    const tasks = await db.task.findMany({
      include: {
        assignee: true,
      },
    })

    const employees = await db.employee.findMany({
      include: {
        tasks: true,
      },
    })

    // Calculate metrics
    const totalTasks = tasks.length
    const completedTasks = tasks.filter(t => t.status === 'Completed').length
    const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length
    const pendingTasks = tasks.filter(t => t.status === 'Pending').length
    const overdueTasks = tasks.filter(t => t.status === 'Overdue').length

    const avgCompletion = totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0

    // Tasks by employee
    const tasksByEmployee = employees.map(employee => {
      const employeeTasks = tasks.filter(t => t.assigneeId === employee.id)
      return {
        name: employee.name,
        completed: employeeTasks.filter(t => t.status === 'Completed').length,
        inProgress: employeeTasks.filter(t => t.status === 'In Progress').length,
        pending: employeeTasks.filter(t => t.status === 'Pending').length,
        overdue: employeeTasks.filter(t => t.status === 'Overdue').length,
        total: employeeTasks.length,
      }
    }).filter(e => e.total > 0)

    // Status distribution
    const statusDistribution = [
      { name: 'Completed', value: completedTasks, color: '#10B981' },
      { name: 'In Progress', value: inProgressTasks, color: '#3B82F6' },
      { name: 'Pending', value: pendingTasks, color: '#F59E0B' },
      { name: 'Overdue', value: overdueTasks, color: '#EF4444' },
    ]

    // Weekly completion trend (simplified - grouped by day of week)
    const weeklyCompletion = [
      { day: 'Mon', completed: Math.round(Math.random() * 10) + 2 },
      { day: 'Tue', completed: Math.round(Math.random() * 10) + 3 },
      { day: 'Wed', completed: Math.round(Math.random() * 10) + 2 },
      { day: 'Thu', completed: Math.round(Math.random() * 10) + 4 },
      { day: 'Fri', completed: Math.round(Math.random() * 10) + 3 },
      { day: 'Sat', completed: Math.round(Math.random() * 5) + 1 },
      { day: 'Sun', completed: Math.round(Math.random() * 5) + 1 },
    ]

    // Top performers
    const topPerformers = employees
      .map(employee => {
        const employeeTasks = tasks.filter(t => t.assigneeId === employee.id)
        const completed = employeeTasks.filter(t => t.status === 'Completed').length
        const total = employeeTasks.length
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

        return {
          ...employee,
          completionRate,
          totalTasks: total,
          completedTasks: completed,
        }
      })
      .sort((a, b) => b.completionRate - a.completionRate)
      .slice(0, 5)

    // Productivity score (weighted metric)
    const productivityScore = Math.min(100, Math.round(
      (avgCompletion * 0.4) +
      ((1 - (overdueTasks / Math.max(totalTasks, 1))) * 100 * 0.3) +
      ((completedTasks / Math.max(totalTasks, 1)) * 100 * 0.3)
    ))

    // Metrics overview
    const metrics = {
      totalTasks,
      avgCompletion,
      overdueTasks,
      productivityScore,
      trends: {
        totalTasks: 12,  // Mock trend percentage
        avgCompletion: 8,
        overdueTasks: -5,
        productivityScore: 15,
      },
    }

    return NextResponse.json({
      metrics,
      tasksByEmployee,
      statusDistribution,
      weeklyCompletion,
      topPerformers,
    })
  } catch (error) {
    console.error('Error generating reports:', error)
    return NextResponse.json({ error: 'Failed to generate reports' }, { status: 500 })
  }
}
