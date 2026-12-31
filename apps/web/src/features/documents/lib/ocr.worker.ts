import { createWorker, OEM, type Worker as Recognizer } from 'tesseract.js'

export type RecognitionUpdate =
	| { type: 'progress'; progress: number }
	| { type: 'result'; text: string }
	| { type: 'unavailable' | 'unreadable' }

function send(update: RecognitionUpdate) {
	self.postMessage(update)
}

// The reader submits pages sequentially. Reuse both language models within
// the request and let the parent terminate this worker on completion.
let recognizer: Recognizer | undefined
function fail() {
	send({ type: recognizer ? 'unreadable' : 'unavailable' })
}
self.onmessage = async ({ data }: MessageEvent<Blob>) => {
	try {
		recognizer ??= await createWorker(['vie', 'eng'], OEM.LSTM_ONLY, {
			workerPath: '/reader/ocr/worker.min.js',
			corePath: '/reader/ocr/core',
			langPath: '/reader/ocr/lang',
			workerBlobURL: false,
			logger: ({ status, progress }) => {
				if (status === 'recognizing text')
					send({ type: 'progress', progress: 0.15 + 0.84 * progress })
				else if (status === 'loading language traineddata')
					send({ type: 'progress', progress: 0.1 * progress })
			},
			errorHandler: fail,
		})
		send({ type: 'progress', progress: 0.12 })
		const result = await recognizer.recognize(data)
		send({ type: 'result', text: result.data.text.trim() })
	} catch {
		fail()
	}
}
