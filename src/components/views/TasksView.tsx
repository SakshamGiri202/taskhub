'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, FileDown, ChevronLeft, ChevronRight, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { getStatusColor, getPriorityColor } from '@/lib/utils'
import { createTask } from '@/lib/actions'
import { useToast } from '@/hooks/use-toast'

interface TasksViewProps {
    initialTasks: any[]
}

export default function TasksView({ initialTasks }: TasksViewProps) {
    const [mounted, setMounted] = useState(false)
    const [tasks, setTasks] = useState(initialTasks)
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage] = useState(5)
    const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false)
    const { toast } = useToast()

    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        priority: 'Medium',
        assignee: 'Sarah Chen', // Default for now
        assigneeId: '',
        dueDate: ''
    })

    useEffect(() => {
        setMounted(true)
    }, [])

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = searchQuery === '' ||
            task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.id.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesStatus = statusFilter === 'all' || task.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const totalPages = Math.ceil(filteredTasks.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const paginatedTasks = filteredTasks.slice(startIndex, endIndex)

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage)
        }
    }

    const exportToCSV = () => {
        const headers = ['ID', 'Title', 'Assignee', 'Status', 'Priority', 'Due Date', 'Progress']
        const csvContent = [
            headers.join(','),
            ...filteredTasks.map(task =>
                [task.id, `"${task.title}"`, task.assigneeName, task.status, task.priority, task.dueDate, `${task.progress}%`].join(',')
            )
        ].join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', 'tasks_export.csv')
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    const handleNewTask = async () => {
        try {
            const created = await createTask(newTask)
            if (created) {
                setTasks([created, ...tasks])
                setIsNewTaskModalOpen(false)
                setNewTask({
                    title: '',
                    description: '',
                    priority: 'Medium',
                    assignee: 'Sarah Chen',
                    assigneeId: '',
                    dueDate: ''
                })
                toast({
                    title: "Success",
                    description: "Task created successfully!",
                })
            } else {
                toast({
                    title: "Error",
                    description: "Failed to create task. Please try again.",
                    variant: "destructive",
                })
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "An unexpected error occurred.",
                variant: "destructive",
            })
        }
    }

    return (
        <div className="p-4 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 lg:mb-8">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">All Tasks</h1>
                    <p className="text-muted-foreground">Manage and track your team's projects.</p>
                </div>
                <Button onClick={() => setIsNewTaskModalOpen(true)} className="w-full sm:w-auto">
                    <Plus className="w-4 h-4 mr-2" />
                    New Task
                </Button>
            </div>

            <div className="grid gap-6">
                {/* Filters and Search */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                            placeholder="Search tasks..."
                            className="pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-4">
                        <div className="w-[180px]">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <Filter className="w-4 h-4 mr-2" />
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="Pending">Pending</SelectItem>
                                    <SelectItem value="Completed">Completed</SelectItem>
                                    <SelectItem value="Overdue">Overdue</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button variant="outline" onClick={exportToCSV} className="hidden sm:flex">
                            <FileDown className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardContent className="p-0">
                        <ScrollArea className="h-[600px]">
                            <table className="hidden sm:table w-full">
                                <thead className="sticky top-0 bg-card border-b border-border">
                                    <tr>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">#</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Title</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Assignee</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Status</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Priority</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Due Date</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Progress</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedTasks.map((task, index) => (
                                        <tr
                                            key={task.id}
                                            className={`border-b border-border hover:bg-accent transition-colors cursor-pointer ${index % 2 === 0 ? 'bg-card' : 'bg-accent/50'
                                                }`}
                                        >
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-muted-foreground font-medium">{startIndex + index + 1}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">{task.title}</p>
                                                    <p className="text-xs text-muted-foreground">{task.subtaskCount} subtasks</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="w-8 h-8">
                                                        <AvatarImage src={task.assigneeAvatar} />
                                                        <AvatarFallback>{task.assigneeName?.[0]}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="text-sm text-foreground">{task.assigneeName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                                                    <span className="text-sm text-foreground">{task.priority}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-foreground">{task.dueDate}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Progress value={task.progress} className="w-[60px]" />
                                                    <span className="text-sm text-foreground">{task.progress}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="sm:hidden p-4 space-y-4">
                                {paginatedTasks.map((task) => (
                                    <Card key={task.id}>
                                        <CardContent className="p-4">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <span className="text-xs text-muted-foreground font-medium">#{startIndex + paginatedTasks.indexOf(task) + 1}</span>
                                                    <h3 className="font-semibold text-foreground mt-1">{task.title}</h3>
                                                    <p className="text-xs text-muted-foreground">{task.subtaskCount} subtasks</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 mb-3">
                                                <Avatar className="w-8 h-8">
                                                    <AvatarImage src={task.assigneeAvatar} />
                                                    <AvatarFallback>{task.assigneeName?.[0]}</AvatarFallback>
                                                </Avatar>
                                                <span className="text-sm text-foreground">{task.assigneeName}</span>
                                            </div>
                                            <div className="flex items-center gap-2 mb-3">
                                                <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                                                <div className="flex items-center gap-1">
                                                    <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                                                    <span className="text-xs text-foreground">{task.priority}</span>
                                                </div>
                                            </div>
                                            <div className="mb-3">
                                                <span className="text-xs text-muted-foreground">Due: {task.dueDate}</span>
                                            </div>
                                            <div>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-xs text-muted-foreground">Progress</span>
                                                    <span className="text-xs font-medium text-foreground">{task.progress}%</span>
                                                </div>
                                                <Progress value={task.progress} className="h-2" />
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </ScrollArea>
                    </CardContent>

                    <div className="border-t border-border p-4 flex flex-col sm:flex-row items-center sm:justify-between gap-4">
                        <Button
                            variant="outline"
                            className="text-primary border-primary hover:bg-primary/10 w-full sm:w-auto"
                            onClick={exportToCSV}
                        >
                            <FileDown className="w-4 h-4 mr-2" />
                            Export CSV
                        </Button>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 min-w-[32px]"
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </Button>
                            <span className="text-sm text-muted-foreground px-2">
                                Page {currentPage} of {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 min-w-[32px]"
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                            >
                                <ChevronRight className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>

            <Dialog open={isNewTaskModalOpen} onOpenChange={setIsNewTaskModalOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Create New Task</DialogTitle>
                        <DialogDescription>
                            Fill in the details below to create a new task for your team.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Title *</Label>
                            <Input
                                id="title"
                                placeholder="Enter task title"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <textarea
                                id="description"
                                placeholder="Enter task description"
                                className="w-full min-h-[80px] px-3 py-2 border-input bg-transparent rounded-md text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                value={newTask.description || ''}
                                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="assignee">Assignee</Label>
                                <Select
                                    value={newTask.assignee}
                                    onValueChange={(value) => setNewTask({ ...newTask, assignee: value as string })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select assignee" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Sarah Chen">Sarah Chen</SelectItem>
                                        <SelectItem value="John Smith">John Smith</SelectItem>
                                        <SelectItem value="Emily Davis">Emily Davis</SelectItem>
                                        <SelectItem value="Mike Johnson">Mike Johnson</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="priority">Priority</Label>
                                <Select
                                    value={newTask.priority}
                                    onValueChange={(value) => setNewTask({ ...newTask, priority: value as any })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="High">High</SelectItem>
                                        <SelectItem value="Medium">Medium</SelectItem>
                                        <SelectItem value="Low">Low</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="dueDate">Due Date</Label>
                            <Input
                                id="dueDate"
                                type="date"
                                value={newTask.dueDate}
                                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsNewTaskModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleNewTask} disabled={!newTask.title}>
                            Create Task
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
