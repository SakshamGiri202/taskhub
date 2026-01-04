import { BarChart3, Settings, LayoutDashboard, Users, Icon } from 'lucide-react'

export type Section = 'tasks' | 'employees' | 'reports' | 'settings'

export interface Task {
    id: string
    title: string
    description: string
    subtaskCount: number
    assignee: string
    assigneeAvatar: string
    status: 'In Progress' | 'Pending' | 'Completed' | 'Overdue'
    priority: 'High' | 'Medium' | 'Low'
    dueDate: string
    progress: number
}

export interface Employee {
    id: string
    name: string
    jobTitle: string
    avatar: string
    tasksCompleted: number
    totalTasks: number
    percentage: number
    totalTasksCount: number
    completedTasksCount: number
    avgDaysPerTask: number
    overdueTasks: number
}

// Extended mock data
export const tasks: Task[] = [
    {
        id: 'TSK-001',
        title: 'Design System Implementation',
        description: 'Create a unified design system',
        subtaskCount: 5,
        assignee: 'Sarah Chen',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        status: 'In Progress',
        priority: 'High',
        dueDate: 'Dec 30, 2024',
        progress: 65
    },
    {
        id: 'TSK-002',
        title: 'API Development',
        description: 'Develop core API endpoints',
        subtaskCount: 8,
        assignee: 'John Smith',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        status: 'In Progress',
        priority: 'High',
        dueDate: 'Dec 28, 2024',
        progress: 45
    },
    {
        id: 'TSK-003',
        title: 'Database Optimization',
        description: 'Optimize database queries',
        subtaskCount: 3,
        assignee: 'Emily Davis',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
        status: 'Pending',
        priority: 'Medium',
        dueDate: 'Jan 5, 2025',
        progress: 0
    },
    {
        id: 'TSK-004',
        title: 'User Testing Phase',
        description: 'Conduct user acceptance testing',
        subtaskCount: 6,
        assignee: 'Sarah Chen',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        status: 'Completed',
        priority: 'Medium',
        dueDate: 'Dec 25, 2024',
        progress: 100
    },
    {
        id: 'TSK-005',
        title: 'Performance Monitoring',
        description: 'Setup performance monitoring tools',
        subtaskCount: 4,
        assignee: 'Mike Johnson',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
        status: 'Overdue',
        priority: 'High',
        dueDate: 'Dec 20, 2024',
        progress: 75
    },
    {
        id: 'TSK-006',
        title: 'UI Component Library',
        description: 'Build reusable UI components',
        subtaskCount: 10,
        assignee: 'Emily Davis',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
        status: 'In Progress',
        priority: 'Medium',
        dueDate: 'Jan 15, 2025',
        progress: 30
    },
    {
        id: 'TSK-007',
        title: 'Authentication System',
        description: 'Implement secure auth flow',
        subtaskCount: 6,
        assignee: 'John Smith',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        status: 'Pending',
        priority: 'High',
        dueDate: 'Jan 10, 2025',
        progress: 0
    },
    {
        id: 'TSK-008',
        title: 'Payment Gateway Integration',
        description: 'Integrate Stripe payments',
        subtaskCount: 4,
        assignee: 'Mike Johnson',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
        status: 'Completed',
        priority: 'High',
        dueDate: 'Dec 22, 2024',
        progress: 100
    },
    {
        id: 'TSK-009',
        title: 'API Documentation',
        description: 'Document API endpoints using Swagger',
        subtaskCount: 5,
        assignee: 'Sarah Chen',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        status: 'Pending',
        priority: 'Low',
        dueDate: 'Jan 20, 2025',
        progress: 0
    },
    {
        id: 'TSK-010',
        title: 'Testing & QA',
        description: 'Run automated tests',
        subtaskCount: 7,
        assignee: 'Emily Davis',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
        status: 'Overdue',
        priority: 'Medium',
        dueDate: 'Dec 18, 2024',
        progress: 50
    },
    {
        id: 'TSK-011',
        title: 'Performance Optimization',
        description: 'Improve application speed',
        subtaskCount: 3,
        assignee: 'John Smith',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        status: 'In Progress',
        priority: 'High',
        dueDate: 'Jan 2, 2025',
        progress: 60
    },
    {
        id: 'TSK-012',
        title: 'Security Audit',
        description: 'Conduct security vulnerability scan',
        subtaskCount: 4,
        assignee: 'Mike Johnson',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
        status: 'Completed',
        priority: 'High',
        dueDate: 'Dec 19, 2024',
        progress: 100
    },
    {
        id: 'TSK-013',
        title: 'Email Notification System',
        description: 'Setup transactional emails',
        subtaskCount: 6,
        assignee: 'Sarah Chen',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        status: 'Pending',
        priority: 'Medium',
        dueDate: 'Jan 25, 2025',
        progress: 0
    },
    {
        id: 'TSK-014',
        title: 'Dashboard Analytics',
        description: 'Implement analytics dashboard',
        subtaskCount: 8,
        assignee: 'Emily Davis',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
        status: 'In Progress',
        priority: 'Low',
        dueDate: 'Jan 8, 2025',
        progress: 40
    },
    {
        id: 'TSK-015',
        title: 'Data Migration',
        description: 'Migrate legacy data',
        subtaskCount: 5,
        assignee: 'John Smith',
        assigneeAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        status: 'Pending',
        priority: 'High',
        dueDate: 'Jan 12, 2025',
        progress: 0
    }
]

export const mockEmployees: Employee[] = [
    {
        id: '1',
        name: 'Sarah Chen',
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
        id: '2',
        name: 'John Smith',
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
        id: '3',
        name: 'Emily Davis',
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
        id: '4',
        name: 'Mike Johnson',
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

export const tasksByEmployeeData = [
    { name: 'Sarah Chen', completed: 10, inProgress: 2, pending: 0 },
    { name: 'John Smith', completed: 12, inProgress: 2, pending: 1 },
    { name: 'Emily Davis', completed: 7, inProgress: 2, pending: 1 },
    { name: 'Mike Johnson', completed: 6, inProgress: 1, pending: 2 }
]

export const weeklyCompletionData = [
    { day: 'Mon', completed: 5 },
    { day: 'Tue', completed: 8 },
    { day: 'Wed', completed: 6 },
    { day: 'Thu', completed: 12 },
    { day: 'Fri', completed: 9 },
    { day: 'Sat', completed: 4 },
    { day: 'Sun', completed: 2 }
]

export const statusDistributionData = [
    { name: 'Completed', value: 35, color: '#10B981' },
    { name: 'In Progress', value: 28, color: '#3B82F6' },
    { name: 'Pending', value: 22, color: '#F59E0B' },
    { name: 'Overdue', value: 15, color: '#EF4444' }
]
