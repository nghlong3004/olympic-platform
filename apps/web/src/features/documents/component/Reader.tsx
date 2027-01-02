import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormSelect, SelectItem } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useEffect, useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import {
	Copy,
	FileDown,
	FileInput,
	ScanText,
	Scissors,
	Search,
	ChevronRight,
} from 'lucide-react'
import { extract, type Mode } from '../lib/extract'
import { download, outputName, pageNumbers, scanLimit } from '../lib/pages'
import { split, type Source, FileIssue } from '../lib/source'
import { type Match, searchPages } from '../lib/search'
import { Preview } from './Preview'

type Tool = 'extract' | 'split' | 'search'
type Fields = { range: string; mode: Mode; term: string }
type Props = {
	source: Source
	onDirty: (value: boolean) => void
	onInsert?: (text: string) => string | undefined
}
type Progress = { label: string; percent: number }

export function Reader({ source, onInsert, onDirty }: Props) {
	const pdf = source.kind === 'pdf'
	const [page, move] = useState(1)
	const [tool, choose] = useState<Tool>('extract')
	const [angle, turn] = useState(0)
	const { control, register, handleSubmit, setValue, watch } = useForm<Fields>({
		defaultValues: { range: '', mode: pdf ? 'auto' : 'scan', term: '' },
	})
	const [status, report] = useState<Progress>()
	const [error, warn] = useState('')
	const [info, announce] = useState('')
	const [text, edit] = useState<string | null>(null)
	const [changed, setDirty] = useState(false)
	const [matches, show] = useState<Match[]>([])
	const job = useRef<AbortController | null>(null)
	const root = useRef<HTMLDivElement>(null)
	const range = watch('range')
	function dirty(value: boolean) {
		setDirty(value)
		onDirty(value)
	}
	useEffect(() => () => job.current?.abort(), [])
	function switchTo(next: Tool) {
		choose(next)
		warn('')
		announce('')
	}
	function cancel() {
		job.current?.abort()
		job.current = null
		report(undefined)
		announce('Đã hủy thao tác.')
	}
	const run = handleSubmit(async (fields) => {
		if (job.current) return
		warn('')
		announce('')
		const controller = new AbortController()
		const { signal } = controller
		job.current = controller
		const progress = (label: string, percent: number) => {
			if (!signal.aborted) report({ label, percent })
		}
		try {
			if (tool === 'search') {
				if (!fields.term.trim()) throw new FileIssue('Nhập cụm từ cần tìm.')
				show([])
				const results = await searchPages(source, fields.term, signal, progress)
				signal.throwIfAborted()
				show(results)
				announce(
					results.length
						? `Tìm thấy trên ${results.length} trang.`
						: 'Không tìm thấy chữ có sẵn. Nếu đây là bản scan, hãy thử nhận dạng chữ.',
				)
				return
			}
			let selected: number[]
			try {
				selected = pageNumbers(
					fields.range.trim() || String(page),
					source.count,
				)
			} catch (err) {
				throw new FileIssue(
					err instanceof Error ? err.message : 'Khoảng trang không hợp lệ.',
				)
			}
			if (tool === 'split') {
				progress('Đang tách trang', 0)
				const pdf = await split(source.file, selected, signal)
				signal.throwIfAborted()
				download(pdf, outputName(source.file.name, 'da-tach.pdf'))
				announce(`Đã tạo PDF mới gồm ${selected.length} trang.`)
				return
			}
			if (
				changed &&
				!confirm('Thay văn bản đã sửa bằng kết quả trích xuất mới?')
			)
				return
			const result = await extract(
				source,
				selected,
				fields.mode,
				angle,
				signal,
				progress,
			)
			signal.throwIfAborted()
			if (!result.text) {
				throw new FileIssue(
					fields.mode === 'text'
						? 'Không có chữ sẵn trên trang đã chọn. Hãy thử chế độ nhận dạng ảnh.'
						: 'Chưa nhận ra chữ. Thử ảnh rõ hơn hoặc xoay trang đúng chiều.',
				)
			}
			edit(result.text)
			dirty(false)
			announce(
				'Đã lấy chữ từ ' +
					(selected.length - result.missed.length) +
					' trang.' +
					(result.scans
						? ' Kiểm tra lại dấu tiếng Việt, số và công thức.'
						: '') +
					(result.missed.length
						? ` Không đọc được trang ${result.missed.join(', ')}.`
						: ''),
			)
		} catch (err) {
			if (!signal.aborted)
				warn(
					err instanceof FileIssue
						? err.message
						: 'Không xử lý được tài liệu. Thử lại với ít trang hơn hoặc kiểm tra tệp.',
				)
		} finally {
			if (!signal.aborted) {
				report(undefined)
				job.current = null
			}
		}
	})
	function view(n: number) {
		move(n)
		if (root.current && root.current.getBoundingClientRect().top < 0)
			root.current.scrollIntoView({ block: 'start' })
	}
	const tools: Array<[Tool, string, typeof Search]> = [
		['extract', 'Lấy chữ', ScanText],
		['search', 'Tìm kiếm', Search],
		['split', 'Tách PDF', Scissors],
	]
	return (
		<div className="reader-grid" ref={root}>
			<Preview
				source={source}
				page={page}
				move={move}
				angle={angle}
				rotate={() => turn((v) => (v + 90) % 360)}
			/>
			<section
				className="surface stack reader-side"
				aria-label="Công cụ tài liệu"
			>
				{pdf ? (
					<fieldset className="reader-tabs" aria-label="Chế độ">
						{tools.map(([value, name, Icon]) => (
							<Button
								variant="platform"
								key={value}
								type="button"
								aria-pressed={tool === value}
								onClick={() => switchTo(value)}
								disabled={!!status}
							>
								<Icon className="icon-default" />
								{name}
							</Button>
						))}
					</fieldset>
				) : (
					<h2 className="cluster">
						<ScanText />
						Nhận dạng chữ trong ảnh
					</h2>
				)}
				<form className="stack" onSubmit={run}>
					{tool === 'search' ? (
						<label>
							Tìm chữ có sẵn trong PDF
							<Input
								platform
								type="search"
								required
								maxLength={120}
								{...register('term')}
								disabled={!!status}
								placeholder="Nhập từ hoặc cụm từ"
							/>
						</label>
					) : (
						<>
							{pdf && (
								<div className="reader-range">
									<label>
										Các trang cần {tool === 'split' ? 'tách' : 'đọc'}
										<Input
											platform
											type="text"
											maxLength={1400}
											{...register('range')}
											placeholder={`Trang hiện tại (${page})`}
											disabled={!!status}
											aria-describedby="range-example"
										/>
									</label>
									<small id="range-example">
										{source.count > 2
											? source.count === 3
												? 'Ví dụ 1, 3. '
												: `Ví dụ 1, 3-${Math.min(5, source.count)}. `
											: ''}
										Để trống để dùng trang đang xem.
									</small>
									<div className="cluster">
										<Button
											variant="platform"
											type="button"
											disabled={!!status || !range}
											onClick={() => setValue('range', '')}
										>
											Trang hiện tại
										</Button>
										<Button
											variant="platform"
											type="button"
											disabled={!!status}
											onClick={() => setValue('range', `1-${source.count}`)}
										>
											Tất cả {source.count} trang
										</Button>
									</div>
								</div>
							)}
							{tool === 'extract' && pdf && (
								<>
									<label>
										Cách lấy chữ
										<FormSelect
											control={control}
											name="mode"
											disabled={!!status}
										>
											<SelectItem value="auto">Tự nhận dạng khi cần</SelectItem>
											<SelectItem value="text">Chỉ lấy chữ có sẵn</SelectItem>
											<SelectItem value="scan">Nhận dạng ảnh (OCR)</SelectItem>
										</FormSelect>
									</label>
									<small>
										Nhận dạng tiếng Việt và tiếng Anh, tối đa {scanLimit} trang
										mỗi lượt.
									</small>
								</>
							)}
							{tool === 'split' && (
								<p>
									Tạo tệp theo thứ tự bạn nhập. Trang trùng chỉ được lấy một
									lần. PDF gốc được giữ nguyên.
								</p>
							)}
						</>
					)}
					{status ? (
						<div role="status" className="stack">
							<strong>{status.label}</strong>
							<progress
								max={100}
								value={status.percent || undefined}
								aria-label="Tiến độ xử lý"
							/>
							<Button
								variant="platform"
								type="button"
								className="secondary"
								onClick={cancel}
							>
								Hủy xử lý
							</Button>
						</div>
					) : (
						<Button variant="platform" type="submit" className="primary">
							{tool === 'search' ? (
								<>
									<Search />
									Tìm trong PDF
								</>
							) : tool === 'split' ? (
								<>
									<Scissors />
									Tải PDF đã tách
								</>
							) : (
								<>
									<ScanText />
									{pdf ? 'Trích xuất văn bản' : 'Nhận dạng chữ'}
								</>
							)}
						</Button>
					)}
					{error && (
						<p role="alert" className="error">
							{error}
						</p>
					)}
					{info && <p role="status">{info}</p>}
				</form>
				{tool === 'search' && matches.length > 0 && (
					<div className="reader-matches">
						{matches.map((m) => (
							<Button
								variant="platform"
								key={m.page}
								type="button"
								aria-current={m.page === page ? 'page' : undefined}
								onClick={() => view(m.page)}
							>
								<span>
									<strong>Trang {m.page}</strong> {m.snippet}
								</span>
								<ChevronRight className="icon-small" />
							</Button>
						))}
					</div>
				)}
				{tool === 'extract' && text !== null && (
					<TextResult
						text={text}
						fileName={source.file.name}
						update={(value) => {
							edit(value)
							dirty(true)
						}}
						onInsert={onInsert}
						saved={() => dirty(false)}
						disabled={!!status}
					/>
				)}
			</section>
		</div>
	)
}

function TextResult({
	text,
	fileName,
	update,
	onInsert,
	saved,
	disabled,
}: {
	text: string
	fileName: string
	update: (value: string) => void
	onInsert?: Props['onInsert']
	saved: () => void
	disabled: boolean
}) {
	const [notice, show] = useState('')
	const [insertError, setError] = useState('')
	const field = useRef<HTMLTextAreaElement>(null)
	async function copy() {
		try {
			await navigator.clipboard.writeText(text)
			show('Đã sao chép.')
			saved()
		} catch {
			field.current?.select()
			show('Đã chọn văn bản. Dùng lệnh sao chép của thiết bị.')
		}
	}
	return (
		<div className="stack reader-output">
			<label>
				Văn bản trích xuất
				<Textarea
					platform
					rows={9}
					ref={field}
					value={text}
					maxLength={500000}
					onChange={(e) => {
						update(e.target.value)
						setError('')
						show('')
					}}
					disabled={disabled}
				/>
			</label>
			<div className="cluster">
				<Button
					variant="platform"
					type="button"
					className="secondary"
					disabled={disabled || !text.trim()}
					onClick={copy}
				>
					<Copy className="icon-small" />
					Sao chép
				</Button>
				<Button
					variant="platform"
					type="button"
					className="secondary"
					disabled={disabled || !text.trim()}
					onClick={() => {
						download(
							new Blob([text], { type: 'text/plain;charset=utf-8' }),
							outputName(fileName, 'van-ban.txt'),
						)
						saved()
						show('Đã tạo tệp văn bản.')
					}}
				>
					<FileDown className="icon-small" />
					Tải TXT
				</Button>
			</div>
			{notice && <small role="status">{notice}</small>}
			{insertError && (
				<p role="alert" className="error">
					{insertError}
				</p>
			)}
			{onInsert && (
				<Button
					variant="platform"
					type="button"
					className="primary"
					disabled={disabled || !text.trim()}
					onClick={() => setError(onInsert(text) ?? '')}
				>
					<FileInput className="icon-small" />
					Tạo nháp câu hỏi
				</Button>
			)}
		</div>
	)
}
