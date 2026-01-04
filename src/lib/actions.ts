'use server'

import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function getTasks() {
    try {
        const tasks = await db.task.findMany({
            orderBy: { createdAt: 'desc' }
        })
        return tasks
    } catch (error) {
        console.error("Failed to fetch tasks:", error)
        return []
    }
}

export async function getEmployees() {
    try {
        const employees = await db.employee.findMany()
        return employees
    } catch (error) {
        console.error("Failed to fetch employees:", error)
        return []
    }
}

export async function createTask(data: any) {
    try {
        console.log("Creating task:", data)
        const newTask = await db.task.create({
            data: {
                title: data.title,
                description: data.description || '',
                priority: data.priority,
                assigneeName: data.assignee,
                assigneeId: data.assigneeId || null,
                dueDate: data.dueDate,
                status: 'Pending',
                assigneeAvatar: data.assigneeAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.assignee}`,
                progress: 0,
                subtaskCount: 0
            }
        })
        revalidatePath('/')
        return newTask
    } catch (error) {
        console.error("Failed to create task:", error)
        return null
    }
}
