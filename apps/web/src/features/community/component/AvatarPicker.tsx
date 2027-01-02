import { Button } from '@/components/ui/button'
import { useEffect, useRef, useState } from 'react'
import { Camera } from 'lucide-react'
import { presets } from '@/components/ui/avatar-presets'
import { Avatar } from '@/components/ui/avatar'

export function AvatarPicker({
	name,
	value,
	change,
	onCrop,
}: {
	name: string
	value: string
	change: (value: string) => void
	onCrop: (active: boolean) => void
}) {
	const canvas = useRef<HTMLCanvasElement>(null)
	const [file, choose] = useState<File>()
	const [image, setImage] = useState<ImageBitmap>()
	const [error, fail] = useState('')
	const [zoom, scale] = useState(1)
	const [x, moveX] = useState(50)
	const [y, moveY] = useState(50)
	useEffect(() => {
		if (!file) return
		let disposed = false
		let bitmap: ImageBitmap | undefined
		createImageBitmap(file)
			.then((b) => {
				if (disposed) {
					b.close()
					return
				}
				bitmap = b
				setImage(b)
			})
			.catch(() => {
				if (!disposed) fail('Không đọc được ảnh. Hãy chọn ảnh khác.')
			})
		return () => {
			disposed = true
			bitmap?.close()
		}
	}, [file])
	useEffect(() => {
		const ctx = canvas.current?.getContext('2d')
		if (!ctx || !image) return
		const size = Math.min(image.width, image.height) / zoom
		ctx.fillStyle = 'white'
		ctx.fillRect(0, 0, 160, 160)
		ctx.drawImage(
			image,
			((image.width - size) * x) / 100,
			((image.height - size) * y) / 100,
			size,
			size,
			0,
			0,
			160,
			160,
		)
	}, [image, zoom, x, y])
	function cancel() {
		onCrop(false)
		choose(undefined)
		setImage(undefined)
		fail('')
		scale(1)
		moveX(50)
		moveY(50)
	}
	return (
		<fieldset className="avatar-picker">
			<legend>Ảnh đại diện</legend>
			<div className="cluster">
				{['', ...Object.keys(presets)].map((id, i) => (
					<Button
						variant="unstyled"
						className="avatar-option"
						type="button"
						key={id}
						aria-pressed={value === id}
						aria-label={['Chữ cái đầu', 'Cú mèo', 'Đỉnh núi', 'Ngôi sao'][i]}
						onClick={() => {
							cancel()
							change(id)
						}}
					>
						<Avatar value={id} name={name} />
					</Button>
				))}
				{value && !Object.hasOwn(presets, value) && (
					<Avatar value={value} name={name} />
				)}
			</div>
			<label className="secondary upload-label inline-flex w-fit max-w-full cursor-pointer items-center justify-center gap-2 rounded-control border border-border bg-transparent px-4 py-2.5 min-h-(--oh-control-height) text-sm font-action leading-action text-foreground hover:bg-accent">
				<Camera className="icon-default" />
				Chọn ảnh cá nhân
				<input
					type="file"
					accept="image/jpeg,image/png,image/webp"
					onChange={(e) => {
						const next = e.target.files?.[0]
						e.target.value = ''
						if (!next) return
						cancel()
						if (
							next.size > 5 * 1024 * 1024 ||
							!['image/png', 'image/jpeg', 'image/webp'].includes(next.type)
						) {
							fail('Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB.')
							return
						}
						onCrop(true)
						choose(next)
					}}
				/>
			</label>
			<small>
				Ảnh đại diện hiển thị công khai. Chỉ phần ảnh đã cắt được tải lên.
			</small>
			{error && <p role="alert">{error}</p>}
			{file && (
				<div className="stack crop-tools">
					{image && (
						<>
							<canvas
								width={160}
								height={160}
								ref={canvas}
								aria-label="Xem trước ảnh đã cắt"
							/>
							<label>
								Thu phóng
								<input
									type="range"
									min="1"
									max="4"
									step="0.05"
									value={zoom}
									onChange={(e) => scale(e.target.valueAsNumber)}
								/>
							</label>
							<label>
								Vị trí ngang
								<input
									type="range"
									value={x}
									onChange={(e) => moveX(e.target.valueAsNumber)}
								/>
							</label>
							<label>
								Vị trí dọc
								<input
									type="range"
									value={y}
									onChange={(e) => moveY(e.target.valueAsNumber)}
								/>
							</label>
							<Button variant="secondary"
								type="button"
								onClick={() => {
									const data = canvas.current?.toDataURL('image/jpeg', 0.87)
									if (!data || data.length > 65536) {
										fail('Ảnh quá lớn. Hãy thử ảnh khác.')
										return
									}
									change(data)
									cancel()
								}}
							>
								Dùng ảnh này
							</Button>
						</>
					)}
					<Button variant="ghost" size="plain" type="button" onClick={cancel}>
						Bỏ cắt ảnh
					</Button>
				</div>
			)}
		</fieldset>
	)
}
