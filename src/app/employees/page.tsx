import { getEmployees } from '@/lib/actions'
import EmployeesView from '@/components/views/EmployeesView'

export const dynamic = 'force-dynamic'

export default async function EmployeesPage() {
    const employees = await getEmployees()

    return <EmployeesView initialEmployees={employees} />
}
