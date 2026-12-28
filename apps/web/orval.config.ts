import { defineConfig } from 'orval'

export default defineConfig({
	olympic: {
		input: {
			target: '../../docs/api/openapi.yaml',
			// The session manager owns credential transport and token rotation.
			filters: { mode: 'exclude', tags: ['probe'] },
		},
		output: {
			target: 'src/generated/olympic.ts',
			schemas: 'src/generated/model',
			mode: 'split',
			client: 'react-query',
			httpClient: 'axios',
			clean: true,
			mock: { generators: [{ type: 'msw' }], delay: false },
			override: {
				tags: {
					credentials: {
						query: { useQuery: false, useMutation: false },
						mutator: {
							path: './src/features/identity/api/credentials.ts',
							name: 'sendCredentials',
						},
					},
				},
				mutator: { path: './src/lib/api.ts', name: 'request' },
				header: false,
			},
		},
	},
})
