import { getTasks } from '@/lib/actions'
import TasksView from '@/components/views/TasksView'

export const dynamic = 'force-dynamic'

export default async function TaskHub() {
  const tasks = await getTasks()

  return <TasksView initialTasks={tasks} />
}
