import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { Suspense } from 'react'
import { Download, FileText } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { DocumentDialog } from '@/features/documents'
export function StudyPDF({
	path,
	title,
	label = 'Mở PDF',
	preview,
}: {
	path: string
	title: string
	label?: string
	preview?: string
}) {
	const pdf = useMutation({
		mutationFn: async () => {
			const response = await fetch(path)
			if (
				!response.ok ||
				!response.headers.get('content-type')?.includes('application/pdf')
			)
				throw Error('PDF unavailable')
			return new File(
				[await response.blob()],
				path.slice(path.lastIndexOf('/') + 1),
				{
					type: 'application/pdf',
				},
			)
		},
	})
	return (
		<>
			<Button
				variant="platform"
				type="button"
				className="secondary"
				disabled={pdf.isPending}
				onClick={() => pdf.mutate()}
			>
				{preview ? (
					<img loading="lazy" width="480" height="300" src={preview} alt="" />
				) : (
					<FileText className="icon-small" />
				)}
				{label}
			</Button>
			<a download href={path} aria-label={'Tải PDF ' + title}>
				<Download className="icon-small" />
				Tải PDF
			</a>
			{pdf.isError && (
				<p role="alert">Chưa mở được PDF. Hãy thử lại hoặc tải tệp về máy.</p>
			)}
			{pdf.data && (
				<Suspense fallback={<Skeleton />}>
					<DocumentDialog
						title={title}
						file={pdf.data}
						onClose={() => pdf.reset()}
					/>
				</Suspense>
			)}
		</>
	)
}
