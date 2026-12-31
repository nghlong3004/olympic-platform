import { useForm } from 'react-hook-form'
import { useCommand } from '../lib/shared'
type Props = {
	action: 'decline' | 'refer' | 'respond'
	id: string
	cancel: () => void
}
const labels = {
	decline: ['Lý do từ chối', 'Xác nhận từ chối'],
	refer: ['Lý do chuyển cho giảng viên phụ trách kỳ thi', 'Xác nhận chuyển'],
	respond: ['Phản hồi cho sinh viên', 'Gửi phản hồi'],
}

export function ReviewDecision({ action, id, cancel }: Props) {
	const command = useCommand()
	const { register, watch, handleSubmit } = useForm<{ message: string }>({
		defaultValues: { message: '' },
	})
	const [label, confirm] = labels[action]
	return (
		<form
			className="stack decision-form"
			onSubmit={handleSubmit(({ message }) => {
				const value = message.trim()
				if (!value) return
				const request =
					action === 'decline'
						? {
								url: `/questions/${id}/review`,
								body: { approve: false, reason: value },
							}
						: {
								url: `/manage/appeals/${id}`,
								body: { message: value, refer: action === 'refer' },
							}
				command.mutate(request, { onSuccess: cancel })
			})}
		>
			<label>
				{label}
				<textarea
					required
					maxLength={action === 'decline' ? 2000 : 3000}
					{...register('message')}
				/>
			</label>
			<div className="cluster">
				<button
					type="submit"
					disabled={command.isPending || !watch('message').trim()}
					className={action === 'decline' ? 'danger' : 'primary'}
				>
					{confirm}
				</button>
				<button
					type="button"
					className="secondary"
					disabled={command.isPending}
					onClick={cancel}
				>
					Hủy
				</button>
			</div>
		</form>
	)
}
