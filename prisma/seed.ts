import { PrismaClient } from '@prisma/client'
import { hash } from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
    console.log('Start seeding ...')

    // Create Admin User
    const password = await hash('password123', 12)
    const admin = await prisma.user.upsert({
        where: { email: 'admin@taskhub.com' },
        update: {},
        create: {
            email: 'admin@taskhub.com',
            name: 'Admin User',
            password,
            role: 'admin',
        },
    })
    console.log({ admin })

    // Employees Data
    const employees = [
        {
            name: 'Sarah Chen',
            email: 'sarah@taskhub.com', // Added mock email
            jobTitle: 'Senior Designer',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
            tasksCompleted: 6,
            totalTasks: 8,
            percentage: 75,
            totalTasksCount: 12,
            completedTasksCount: 10,
            avgDaysPerTask: 3.5,
            overdueTasks: 1
        },
        {
            name: 'John Smith',
            email: 'john@taskhub.com',
            jobTitle: 'Backend Developer',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
            tasksCompleted: 8,
            totalTasks: 10,
            percentage: 80,
            totalTasksCount: 15,
            completedTasksCount: 12,
            avgDaysPerTask: 4.2,
            overdueTasks: 2
        },
        {
            name: 'Emily Davis',
            email: 'emily@taskhub.com',
            jobTitle: 'Frontend Developer',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
            tasksCompleted: 4,
            totalTasks: 6,
            percentage: 67,
            totalTasksCount: 10,
            completedTasksCount: 7,
            avgDaysPerTask: 2.8,
            overdueTasks: 0
        },
        {
            name: 'Mike Johnson',
            email: 'mike@taskhub.com',
            jobTitle: 'DevOps Engineer',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
            tasksCompleted: 5,
            totalTasks: 8,
            percentage: 62,
            totalTasksCount: 9,
            completedTasksCount: 6,
            avgDaysPerTask: 5.1,
            overdueTasks: 2
        }
    ]

    // Seed Employees
    for (const emp of employees) {
        await prisma.employee.upsert({
            where: { email: emp.email },
            update: {},
            create: emp,
        })
    }
    console.log('Employees seeded')

    // Retrieve employees to map for tasks
    const allEmployees = await prisma.employee.findMany()

    // Tasks Data (Subset for brevity, matching employees)
    const tasks = [
        {
            title: 'Design System Implementation',
            description: 'Create a unified design system',
            subtaskCount: 5,
            assigneeName: 'Sarah Chen',
            assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
            status: 'In Progress',
            priority: 'High',
            dueDate: 'Dec 30, 2024',
            progress: 65
        },
        {
            title: 'API Development',
            description: 'Develop core API endpoints',
            subtaskCount: 8,
            assigneeName: 'John Smith',
            assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
            status: 'In Progress',
            priority: 'High',
            dueDate: 'Dec 28, 2024',
            progress: 45
        },
        {
            title: 'Database Optimization',
            description: 'Optimize database queries',
            subtaskCount: 3,
            assigneeName: 'Emily Davis',
            assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
            status: 'Pending',
            priority: 'Medium',
            dueDate: 'Jan 5, 2025',
            progress: 0
        },
        {
            title: 'Performance Monitoring',
            description: 'Setup performance monitoring tools',
            subtaskCount: 4,
            assigneeName: 'Mike Johnson',
            assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
            status: 'Overdue',
            priority: 'High',
            dueDate: 'Dec 20, 2024',
            progress: 75
        }
    ]

    // Seed Tasks
    for (const task of tasks) {
        const assignee = allEmployees.find(e => e.name === task.assigneeName)

        // Check if task exists to avoid duplicates on re-run (simple check by title)
        const existing = await prisma.task.findFirst({
            where: { title: task.title }
        })

        if (!existing) {
            await prisma.task.create({
                data: {
                    ...task,
                    assigneeId: assignee?.id
                }
            })
        }
    }
    console.log('Tasks seeded')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
