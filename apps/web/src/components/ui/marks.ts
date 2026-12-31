import { createLucideIcon } from 'lucide-react'

// Navigation marks use the same 24 px grid as the other controls.
const tint = { fill: 'currentColor', fillOpacity: '.14', strokeWidth: '1.8' }
export const HomeMark = createLucideIcon('HomeMark', [
	[
		'path',
		{ key: 'roof', d: 'm2 10 9-7a1.6 1.6 0 0 1 2 0l9 7', strokeWidth: '1.8' },
	],
	[
		'path',
		{
			key: 'door',
			d: 'M4.5 8.5V19a2 2 0 0 0 2 2H10v-6a2 2 0 0 1 4 0v6h3.5a2 2 0 0 0 2-2V8.5L12 2.75Z',
			...tint,
		},
	],
])
export const StudyMark = createLucideIcon('StudyMark', [
	[
		'path',
		{
			key: 'book',
			d: 'M12 6Q8 3 2 4v14q6-1 10 2 4-3 10-2V4q-6-1-10 2v14',
			strokeWidth: '1.8',
		},
	],
	[
		'path',
		{
			key: 'page',
			d: 'M12 6Q8 3 2 4v14q6-1 10 2Z',
			stroke: 'none',
			fill: 'currentColor',
			fillOpacity: '.14',
		},
	],
	[
		'path',
		{
			key: 'mark',
			d: 'M16 4v7l1.65-1.4L19.3 11V3.8Z',
			fill: 'currentColor',
			stroke: 'none',
		},
	],
])
export const ContestMark = createLucideIcon('ContestMark', [
	['path', { key: 'bowl', d: 'M6 3h12c0 6-.8 12-6 12S6 9 6 3Z', ...tint }],
	[
		'path',
		{
			key: 'trim',
			d: 'M6 5H2.25C2.25 9 4 11 8 12m10-7h3.75c0 4-1.75 6-5.75 7m-4 3v4m-4.5 2h9M10 19h4',
			strokeWidth: '1.8',
		},
	],
])

const leaves =
	'M4.3 8Q3 4.3 7.7 2q.1 4-3.4 6M3.9 12.4Q.6 11.2 1 6.8q3.4 1.7 2.9 5.6M5.6 16.5Q1.7 16.3.4 12.4q4 .3 5.2 4.1M9.3 19.4Q5 21 2.5 17.2q4-.6 6.8 2.2M5.7 13.8Q4.3 11 6.5 8.5q1.2 3.2-.8 5.3M8.9 17.6Q5.9 16 7.4 13q2.2 2 1.5 4.6'
export const Laurel = createLucideIcon('Laurel', [
	[
		'path',
		{
			key: 'star',
			d: 'm12 4.6 1.6 3.1 3.5.55-2.5 2.45.55 3.5L12 12.6l-3.15 1.6.55-3.5-2.5-2.45 3.5-.55Z',
			stroke: 'none',
			fill: 'currentColor',
		},
	],
	['path', { key: 'left', d: leaves, fill: 'currentColor', stroke: 'none' }],
	[
		'path',
		{
			key: 'right',
			d: leaves,
			transform: 'translate(24) scale(-1 1)',
			fill: 'currentColor',
			stroke: 'none',
		},
	],
	[
		'path',
		{
			key: 'stems',
			d: 'M4.5 8Q3 17 14 21m5.5-13Q21 17 10 21',
			strokeWidth: '1.2',
		},
	],
])
export const ContrastMark = createLucideIcon('ContrastMark', [
	['circle', { key: 'rim', cx: '12', cy: '12', r: '9.3', strokeWidth: '1.8' }],
	[
		'path',
		{
			key: 'shade',
			d: 'M12 2.7a9.3 9.3 0 0 1 0 18.6Z',
			stroke: 'none',
			fill: 'currentColor',
		},
	],
])
