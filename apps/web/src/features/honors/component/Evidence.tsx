import { Button } from '@/components/ui/button'
import { Suspense, useState } from 'react'
import { Download, Eye, ExternalLink } from 'lucide-react'
import { DocumentDialog } from '@/features/documents'
import { Skeleton } from '@/components/ui/skeleton'

const types = new Map([
	['application/pdf', 'pdf'],
	['image/png', 'png'],
	['image/jpeg', 'jpg'],
])

export function Evidence({ value }: { value: string }) {
	const [file, view] = useState<File>()
	const [error, report] = useState('')
	if (value.startsWith('https://'))
		return (
			<a
				href={value}
				target="_blank"
				rel="noreferrer noopener"
				className="cluster"
			>
				<ExternalLink className="icon-small" />
				Mở liên kết minh chứng · {value}
			</a>
		)
	const header = /^data:(application\/pdf|image\/(?:jpeg|png));base64,/.exec(
		value,
	)
	if (!header) return <p>Minh chứng không đúng định dạng.</p>
	const type = header[1]
	const name = `minh-chung.${types.get(type)}`
	function open() {
		try {
			const decoded = atob(value.slice(header?.[0].length))
			const bytes = Uint8Array.from(decoded, (c) => c.charCodeAt(0))
			view(new File([bytes], name, { type }))
			report('')
		} catch {
			report('Không thể đọc minh chứng. Hãy kiểm tra tệp gốc.')
		}
	}
	return (
		<div className="cluster">
			<Button
				variant="platform"
				type="button"
				className="secondary"
				onClick={open}
			>
				<Eye className="icon-default" />
				Xem minh chứng
			</Button>
			<a download={name} href={value}>
				<Download className="icon-small" />
				Tải minh chứng
			</a>
			{error && (
				<span role="alert" className="error">
					{error}
				</span>
			)}
			{file && (
				<Suspense fallback={<Skeleton />}>
					<DocumentDialog file={file} onClose={() => view(undefined)} />
				</Suspense>
			)}
		</div>
	)
}
