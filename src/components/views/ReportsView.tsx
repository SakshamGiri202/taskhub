'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Calendar as CalendarIcon, TrendingUp, TrendingDown, AlertCircle, Award, Download, FileText } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { DateRange } from 'react-day-picker'
import { addDays, format } from 'date-fns'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

interface ReportsViewProps {
    tasks: any[]
    employees: any[]
}

export default function ReportsView({ tasks, employees }: ReportsViewProps) {
    const [date, setDate] = useState<DateRange | undefined>({
        from: new Date(2024, 11, 1),
        to: new Date(2024, 11, 31),
    })

    // Derived Data for Charts
    const tasksByEmployeeData = employees.map(emp => {
        const empTasks = tasks.filter(t => t.assigneeName === emp.name || t.assigneeId === emp.id)
        return {
            name: emp.name,
            completed: empTasks.filter(t => t.status === 'Completed').length,
            inProgress: empTasks.filter(t => t.status === 'In Progress').length,
            pending: empTasks.filter(t => t.status === 'Pending').length
        }
    })

    const statusCounts = tasks.reduce((acc: any, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1
        return acc
    }, {})

    const statusDistributionData = [
        { name: 'Completed', value: statusCounts['Completed'] || 0, color: '#10B981' },
        { name: 'In Progress', value: statusCounts['In Progress'] || 0, color: '#3B82F6' },
        { name: 'Pending', value: statusCounts['Pending'] || 0, color: '#F59E0B' },
        { name: 'Overdue', value: statusCounts['Overdue'] || 0, color: '#EF4444' }
    ]

    // Mock weekly trend for now as real history requires transaction logs or created date analysis bucketed by day
    // We can try to bucket by updated/created date if available in ISO string or Date object
    const weeklyCompletionData = [
        { day: 'Mon', completed: 5 },
        { day: 'Tue', completed: 8 },
        { day: 'Wed', completed: 6 }, // Keeping mock for trend as we don't have historical snapshots
        { day: 'Thu', completed: 12 },
        { day: 'Fri', completed: 9 },
        { day: 'Sat', completed: 4 },
        { day: 'Sun', completed: 2 }
    ]

    const handleExportPDF = async () => {
        const element = document.getElementById('report-content')
        if (!element) return

        try {
            const canvas = await html2canvas(element, {
                scale: 2,
                logging: false,
                useCORS: true
            })
            const imgData = canvas.toDataURL('image/png')
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [canvas.width, canvas.height]
            })

            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height)
            pdf.save('taskhub-report.pdf')
        } catch (error) {
            console.error('Error generating PDF:', error)
        }
    }

    const handleExportExcelReport = () => {
        const headers = ['Employee Name', 'Job Title', 'Total Tasks', 'Completed', 'Percentage', 'Overdue']
        const csvContent = [
            headers.join(','),
            ...employees.map(emp =>
                [
                    `"${emp.name}"`,
                    `"${emp.jobTitle}"`,
                    emp.totalTasksCount,
                    emp.completedTasksCount,
                    `${emp.percentage}%`,
                    emp.overdueTasks
                ].join(',')
            )
        ].join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', 'performance_report.csv')
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    return (
        <div className="p-4 lg:p-8" id="report-content">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 lg:mb-8">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Reports & Analytics</h1>
                    <p className="text-muted-foreground">Detailed insights into your team's performance.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                id="date"
                                variant={"outline"}
                                className={`w-[240px] justify-start text-left font-normal ${!date && "text-muted-foreground"}`}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date?.from ? (
                                    date.to ? (
                                        <>
                                            {format(date.from, "LLL dd, y")} -{" "}
                                            {format(date.to, "LLL dd, y")}
                                        </>
                                    ) : (
                                        format(date.from, "LLL dd, y")
                                    )
                                ) : (
                                    <span>Pick a date</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={date?.from}
                                selected={date}
                                onSelect={setDate}
                                numberOfMonths={2}
                            />
                        </PopoverContent>
                    </Popover>
                    <Button variant="outline" onClick={handleExportExcelReport}>
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
                    <Button onClick={handleExportPDF}>
                        <FileText className="w-4 h-4 mr-2" />
                        Export PDF
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardContent className="p-6">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-3xl font-bold text-foreground">{tasks.length}</span>
                            <span className="text-sm text-muted-foreground">Total Tasks</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-green-600 text-xs font-medium">
                            <TrendingUp className="w-3 h-3" />
                            <span>12% vs last month</span>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
                            <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-3xl font-bold text-foreground">
                                {Math.round(employees.reduce((acc, emp) => acc + emp.percentage, 0) / (employees.length || 1))}%
                            </span>
                            <span className="text-sm text-muted-foreground">Avg Completion</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-green-600 text-xs font-medium">
                            <TrendingUp className="w-3 h-3" />
                            <span>5% vs last month</span>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
                            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-3xl font-bold text-foreground">
                                {tasks.filter(t => t.status === 'Overdue').length}
                            </span>
                            <span className="text-sm text-muted-foreground">Overdue Tasks</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-red-600 text-xs font-medium">
                            <TrendingDown className="w-3 h-3" />
                            <span>2 vs last month</span>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4">
                            <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-3xl font-bold text-foreground">8.5</span>
                            <span className="text-sm text-muted-foreground">Productivity Score</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-green-600 text-xs font-medium">
                            <TrendingUp className="w-3 h-3" />
                            <span>0.8 vs last month</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Tasks by Employee</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={tasksByEmployeeData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis fontSize={12} tickLine={false} axisLine={false} />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="completed" name="Completed" fill="#10B981" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="inProgress" name="In Progress" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Weekly Completion Trend</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={weeklyCompletionData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="day" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis fontSize={12} tickLine={false} axisLine={false} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Status Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusDistributionData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {statusDistributionData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Top Performers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            {employees.slice(0, 3).sort((a, b) => b.percentage - a.percentage).map((employee, index) => (
                                <div key={employee.id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="w-10 h-10 border-2 border-background shadow-sm">
                                            <AvatarImage src={employee.avatar} />
                                            <AvatarFallback>{employee.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold text-foreground">{employee.name}</p>
                                            <p className="text-xs text-muted-foreground">{employee.percentage}% completion</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {index === 0 && <Award className="w-6 h-6 text-yellow-500" />}
                                        {index === 1 && <Award className="w-5 h-5 text-gray-400" />}
                                        {index === 2 && <Award className="w-5 h-5 text-amber-700" />}
                                    </div>
                                </div>
                            ))}
                            <Button variant="outline" className="w-full mt-2">View Leaderboard</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
