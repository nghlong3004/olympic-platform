import { Button } from '@/components/ui/button'
import { Link, useBlocker } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import {
	ClipboardCheck,
	FilePlus2,
	FolderOpen,
	LockKeyhole,
	ScanText,
	Scissors,
	Upload,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { accept } from '../lib/pages'
import { openSource, type Source } from '../lib/source'
import { Reader } from './Reader'
import './reader.css'

type Props = {
	file?: File
	onInsert?: (text: string) => string | undefined
	onDirty?: (value: boolean) => void
}

function Cover() {
	return (
		<svg
			className="reader-art"
			viewBox="0 0 260 175"
			aria-hidden="true"
			fill="none"
		>
			<path
				d="M25 124Q99 188 224 128Q279 89 205 47Q71 -3 25 69Q8 100 25 124"
				fill="var(--oh-soft)"
			/>
			<g transform="rotate(14 135 89)">
				<rect
					x="102"
					y="22"
					width="98"
					height="126"
					rx="10"
					fill="var(--oh-brand)"
				/>
				<path
					d="M122 50h55m-55 15h32"
					stroke="var(--oh-surface)"
					strokeWidth="5"
					strokeLinecap="round"
				/>
			</g>
			<g transform="rotate(-9 120 87)">
				<path
					d="M73 15H131L160 44V143Q160 153 150 153H73Q63 153 63 143V25Q63 15 73 15Z"
					fill="var(--oh-surface)"
					stroke="var(--oh-brand)"
					strokeWidth="3"
				/>
				<path
					d="M131 15v29h29"
					stroke="var(--oh-brand)"
					strokeWidth="3"
					strokeLinejoin="round"
					fill="var(--oh-soft)"
				/>
				<path
					d="M81 70h62M81 87h39M81 104h61M81 121h32"
					strokeLinecap="round"
					strokeWidth="6"
					stroke="var(--oh-line)"
				/>
				<path
					d="M81 46h21"
					strokeLinecap="round"
					strokeWidth="7"
					stroke="var(--oh-brand)"
				/>
			</g>
			<circle
				cx="169"
				cy="105"
				r="31"
				fill="var(--oh-surface)"
				fillOpacity=".85"
				stroke="var(--oh-ocean-accent)"
				strokeWidth="8"
			/>
			<path
				d="M192 128l23 23"
				stroke="var(--oh-ocean-accent)"
				strokeWidth="12"
				strokeLinecap="round"
			/>
			<path
				d="M49 24v16m-8-8h16m171 33v10m-5-5h10"
				stroke="var(--oh-ocean-accent)"
				strokeWidth="3"
				strokeLinecap="round"
			/>
		</svg>
	)
}

export function Workbench({ file: initial, onInsert, onDirty }: Props) {
	const picker = useRef<HTMLInputElement>(null)
	const [file, choose] = useState(initial)
	const [drag, highlight] = useState(false)
	const [error, report] = useState('')
	const [source, show] = useState<Source>()
	const [edited, setEdited] = useState(false)
	useBlocker({
		disabled: !edited,
		shouldBlockFn: () =>
			!window.confirm('Rời tài liệu và bỏ phần văn bản đã sửa?'),
	})
	function changed(value: boolean) {
		setEdited(value)
		onDirty?.(value)
	}
	function select(next?: File) {
		if (!next || next === file) return
		if (edited && !confirm('Bỏ phần văn bản đã sửa để mở tài liệu khác?'))
			return
		changed(false)
		report('')
		show(undefined)
		choose(next)
	}
	useEffect(() => {
		if (!file) return
		const job = new AbortController()
		const timeout = setTimeout(() => {
			job.abort()
			report('Tệp mở quá lâu. Hãy thử lại với tệp nhẹ hơn.')
		}, 60000)
		openSource(file, job.signal)
			.then(
				(doc) => {
					if (!job.signal.aborted) show(doc)
				},
				(error) => {
					if (!job.signal.aborted)
						report(
							error instanceof Error
								? error.message
								: 'Không đọc được tài liệu.',
						)
				},
			)
			.finally(() => clearTimeout(timeout))
		return () => {
			clearTimeout(timeout)
			job.abort()
		}
	}, [file])
	return (
		<div className="workbench stack">
			{!initial && (
				<input
					ref={picker}
					type="file"
					hidden
					aria-label="Chọn PDF hoặc ảnh"
					accept={accept}
					onChange={(e) => {
						select(e.target.files?.[0])
						e.target.value = ''
					}}
				/>
			)}
			{!file || error ? (
				<section className="surface reader-welcome">
					{error && <p role="alert">{error}</p>}
					{!initial && (
						<>
							<Button
								variant="ghost" size="plain"
								type="button"
								aria-label="Chọn tệp"
								onClick={() => picker.current?.click()}
								className="reader-drop"
								data-drag={drag || undefined}
								onDragOver={(e) => {
									e.preventDefault()
									highlight(true)
								}}
								onDragLeave={() => highlight(false)}
								onDrop={(e) => {
									e.preventDefault()
									highlight(false)
									select(e.dataTransfer.files[0])
								}}
							>
								<Cover />
								<strong>Mở PDF hoặc ảnh</strong>
								<span>Kéo tệp vào đây hoặc chọn từ thiết bị.</span>
								<span className="primary inline-flex w-fit max-w-full items-center justify-center gap-2 rounded-control bg-primary px-4 py-2.5 min-h-(--oh-control-height) text-sm font-action leading-action text-primary-foreground">
									<Upload className="icon-default" />
									Chọn tệp
								</span>
								<small>PDF, JPG, PNG, WebP · Tối đa 25 MB</small>
							</Button>
							<div className="reader-tips">
								<div>
									<ScanText />
									<strong>Đọc và tìm kiếm</strong>
									<p>Mở từng trang hoặc tìm chữ có sẵn trong PDF.</p>
								</div>
								<div>
									<Scissors />
									<strong>Tách trang</strong>
									<p>Chọn các trang cần học và tải thành một PDF mới.</p>
								</div>
								<div>
									<ClipboardCheck />
									<strong>Nhận dạng chữ</strong>
									<p>
										Lấy chữ Việt, Anh từ bản scan rồi sửa lại trước khi dùng.
									</p>
								</div>
							</div>
							<p className="reader-privacy">
								<LockKeyhole className="icon-default" />
								PDF và ảnh được xử lý ngay trên thiết bị của bạn.
							</p>
						</>
					)}
				</section>
			) : !source ? (
				<section className="stack">
					<Skeleton shape="preview" />
					{!initial && (
						<Button variant="secondary"
							type="button"
							onClick={() => choose(undefined)}
						>
							Hủy mở tệp
						</Button>
					)}
				</section>
			) : (
				<>
					<header className="reader-title">
						<div>
							<h2>{file.name}</h2>
							<small>
								{source.kind === 'pdf' ? `${source.count} trang` : 'Ảnh'} ·{' '}
								{new Intl.NumberFormat('vi-VN', {
									maximumFractionDigits: 1,
								}).format(file.size / 1024)}{' '}
								KB
							</small>
						</div>
						{!initial && (
							<Button variant="secondary"
								type="button"
								onClick={() => picker.current?.click()}
							>
								<FolderOpen className="icon-default" />
								Đổi tệp
							</Button>
						)}
					</header>
					<Reader source={source} onInsert={onInsert} onDirty={changed} />
				</>
			)}
		</div>
	)
}

export function DocumentPage() {
	return (
		<div className="stack">
			<header className="page-heading">
				<h1>
					<FilePlus2 className="icon-large" />
					Đọc tài liệu
				</h1>
				<Button asChild variant="secondary">
					<Link from="/" href="/practice?view=notes">
						Kho tài liệu
					</Link>
				</Button>
			</header>
			<Workbench />
		</div>
	)
}
