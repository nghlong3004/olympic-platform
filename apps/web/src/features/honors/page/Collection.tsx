import { Button } from '@/components/ui/button'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Award, Crown, Frame } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { MyAvatar } from '@/components/ui/avatar'
import type { User } from '@/features/identity'
import type {
	HonorCollection,
	HonorEquipment,
	HonorItem,
} from '@/generated/model'
import { api } from '@/lib/api'

export function Collection({
	user,
	data,
}: {
	user: User
	data: HonorCollection
}) {
	const [tab, setTab] = useState('Danh hiệu')
	const [eq, set] = useState<HonorEquipment>(data.equipped)
	const cache = useQueryClient()
	const save = useMutation({
		mutationFn: () => api.post('/collection', eq),
		onSuccess: () => cache.invalidateQueries(),
	})
	function toggle(i: HonorItem) {
		if (i.kind === 'Danh hiệu')
			set({ ...eq, title: eq.title === i.name ? '' : i.name })
		else if (i.kind === 'Khung ảnh')
			set({ ...eq, frame: eq.frame === i.name ? '' : i.name })
		else if (eq.badges.includes(i.name))
			set({ ...eq, badges: eq.badges.filter((b) => b !== i.name) })
		else if (eq.badges.length >= 5)
			toast.error('Bỏ một huy hiệu trước khi chọn thêm')
		else set({ ...eq, badges: [...eq.badges, i.name] })
	}
	const Icon = tab === 'Danh hiệu' ? Crown : tab === 'Khung ảnh' ? Frame : Award
	return (
		<div className="honor-form stack">
			<h1>Bộ sưu tập</h1>
			<section className="surface stack">
				<div className="cluster">
					<span className="honor-frame" data-frame={eq.frame}>
						<MyAvatar user={user} />
					</span>
					<h2>{user.displayName}</h2>
					{eq.title}
				</div>
				<div className="cluster">
					{eq.badges.map((b) => (
						<span className="badge" key={b}>
							{b}
						</span>
					))}
					{eq.badges.length}/5 huy hiệu
				</div>
				<div className="cluster">
					<Button
						variant="platform"
						type="button"
						className="primary"
						disabled={save.isPending}
						onClick={() => save.mutate()}
					>
						Lưu thay đổi
					</Button>
					<Button
						variant="platform"
						type="button"
						className="secondary"
						onClick={() => set(data.equipped)}
					>
						Hủy
					</Button>
				</div>
			</section>
			<div className="cluster">
				{['Danh hiệu', 'Huy hiệu', 'Khung ảnh'].map((k) => (
					<Button
						variant="platform"
						type="button"
						key={k}
						className={tab === k ? 'primary' : 'secondary'}
						aria-pressed={tab === k}
						onClick={() => setTab(k)}
					>
						{k}
					</Button>
				))}
			</div>
			<div className="grid-list">
				{data.items
					.filter((i) => i.kind === tab)
					.map((i) => {
						const equipped = [eq.title, eq.frame, ...eq.badges].includes(
								i.name,
							),
							locked = i.progress < i.goal
						return (
							<section key={i.name} className="surface stack">
								<Icon aria-hidden="true" />
								<h3>{i.name}</h3>
								<small>{i.rarity}</small>
								<div>{i.rule}</div>
								<progress
									aria-label={i.rule}
									value={Math.min(i.progress, i.goal)}
									max={i.goal}
								/>
								{Math.min(i.progress, i.goal)}/{i.goal}
								<Button
									variant="platform"
									type="button"
									className={equipped ? 'primary' : 'secondary'}
									aria-pressed={equipped}
									disabled={locked}
									onClick={() => toggle(i)}
								>
									{locked
										? 'Đang khóa'
										: equipped
											? 'Đang dùng · Gỡ'
											: 'Đã sở hữu · Chọn'}
								</Button>
							</section>
						)
					})}
			</div>
			<h2>Lịch sử danh hiệu</h2>
			{data.history.length ? (
				data.history.map((line) => <p key={line}>{line}</p>)
			) : (
				<p>Chưa có thay đổi danh hiệu.</p>
			)}
		</div>
	)
}
