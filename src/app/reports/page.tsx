import { getTasks, getEmployees } from '@/lib/actions'
import ReportsView from '@/components/views/ReportsView'

export const dynamic = 'force-dynamic'

export default async function ReportsPage() {
    const tasks = await getTasks()
    const employees = await getEmployees()

    return <ReportsView tasks={tasks} employees={employees} />
}
