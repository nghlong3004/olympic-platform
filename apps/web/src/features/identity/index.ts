import { lazy } from 'react'
export const AdminHome = lazy(async () => ({
	default: (await import('./page/AdminHome')).AdminHome,
}))
export const LecturerQueue = lazy(async () => ({
	default: (await import('./page/LecturerAccess')).LecturerQueue,
}))
export { AuthSkeleton } from './component/AuthSkeleton'
export { AuthScene } from './component/AuthScene'
export { roleNames } from './api/auth'
export { auth, type User } from './api/auth'
export const AuthForm = lazy(async () => ({
	default: (await import('./component/AuthForm')).AuthForm,
}))
export {
	refreshSession,
	useLogout,
	useSession,
	useSessionStartup,
} from './hook/useSession'
export const Account = lazy(async () => ({
	default: (await import('./page/Account')).Account,
}))
