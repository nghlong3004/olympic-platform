import { X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Workbench } from './Workbench'

type Props = {
	file?: File
	onClose: () => void
	onInsert?: (text: string) => string | undefined
}
export function DocumentDialog({ file, onClose, onInsert }: Props) {
	const dialog = useRef<HTMLDialogElement>(null)
	const dirty = useRef(false)
	useLayoutEffect(() => {
		const current = dialog.current
		current?.showModal()
		return () => current?.close()
	}, [])
	function close() {
		if (dirty.current && !confirm('Đóng tài liệu và bỏ phần văn bản đã sửa?'))
			return
		// Close while the trigger is still connected so focus returns to it.
		dialog.current?.close()
		onClose()
	}
	return createPortal(
		<dialog
			ref={dialog}
			className="workspace reader-dialog"
			aria-label={file ? 'Xem minh chứng' : 'Tạo câu hỏi từ tài liệu'}
			onCancel={(e) => {
				e.preventDefault()
				close()
			}}
			onPointerDown={(e) => {
				if (e.target !== e.currentTarget) return
				const { left, right, top, bottom } =
					e.currentTarget.getBoundingClientRect()
				if (
					e.clientX < left ||
					e.clientX > right ||
					e.clientY < top ||
					e.clientY > bottom
				)
					close()
			}}
		>
			<header>
				<h2>{file ? 'Xem minh chứng' : 'Tạo câu hỏi từ tài liệu'}</h2>
				<button
					type="button"
					className="icon-button"
					aria-label="Đóng tài liệu"
					onClick={close}
				>
					<X />
				</button>
			</header>
			<Workbench
				file={file}
				onDirty={(value) => {
					dirty.current = value
				}}
				onInsert={onInsert}
			/>
		</dialog>,
		document.body,
	)
}
