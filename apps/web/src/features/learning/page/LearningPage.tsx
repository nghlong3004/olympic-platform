import type { Viewer } from '../lib/shared'
import { Calendar } from './Calendar'
import { Exam } from './Exam'
import { Manage } from './Manage'
import { Practice } from './Practice'
import { Appeals, Results } from './Results'

export function LearningPage({ path, user }: { path: string; user: Viewer }) {
	const [, section, action, detail] = path.split('/')
	const manage = section === 'manage'
	if (manage)
		return action === 'appeals' ? (
			<Appeals admin={user?.role === 'admin'} />
		) : detail ? (
			<Results id={detail} manage user={user} />
		) : (
			<Manage />
		)
	if (section === 'exam') return <Exam key={action} id={action} user={user} />
	if (section === 'results') return <Results id={action} user={user} />
	if (section === 'contests') return <Calendar user={user} id={action} />
	return <Practice id={detail || action} user={user} run={action === 'run'} />
}
