export function Towers() {
	return (
		<svg viewBox="0 0 1440 800" preserveAspectRatio="none">
			<title>Khu trung tâm ven biển</title>
			<defs>
				<g id="tall">
					<path d="M-53 0v-343l76-37V0Z" fill="url(#facade)" />
					<path d="M23-380l42 27V0H23Z" fill="var(--steel)" />
					<path
						d="M-47-334l65-32V0h-65ZM28-363l32 19V0H28Z"
						fill="url(#offices)"
						opacity=".48"
					/>
					<path
						d="M-56-344l80-39 42 27M-56-246l80-31 42 24M-56-145l80-24 42 19"
						fill="none"
						stroke="var(--ivory)"
						strokeWidth="6"
					/>
					<path
						d="M-50-213l69-94v34l-69 107zm0 91 69-102v10l-69 112z"
						fill="var(--ivory)"
						opacity=".36"
					/>
					<path d="M23-382V0M-15-361V0" stroke="var(--glass)" strokeWidth="4" />
				</g>
			</defs>
			<use href="#district" transform="translate(0 780) scale(2 2.6)" />
			<use href="#district" transform="translate(617 750) scale(2.6 2.85)" />
			<use href="#tall" transform="translate(798 739) scale(.76 1.16)" />
			<use href="#tall" transform="translate(883 741) scale(.64 .9)" />
			<path d="M1023 66v133m-21-64v66" stroke="var(--steel)" strokeWidth="5" />
			<path d="M1023 61v10" stroke="var(--lit)" strokeWidth="6" />
			<use href="#tall" transform="translate(1000 737) scale(1.22 1.52)" />
			<use href="#tall" transform="translate(1140 760) scale(.95 1.12)" />
			<use href="#tall" transform="translate(1260 760) scale(.82 .83)" />
			<use href="#tall" transform="translate(1400 806) scale(1.07 1.38)" />
			<use href="#district" transform="translate(437 775) scale(2.35 1.8)" />
			<use href="#district" transform="translate(780 781) scale(2.4 2.45)" />
			<use href="#district" transform="translate(1110 780) scale(2.65 2.6)" />
			<path
				d="M0 723l110-33 160 21 60-15 215 32 190-42 200 39 100-10 149 20 256-21v86H0Z"
				fill="var(--island)"
			/>
		</svg>
	)
}

function Trees({
	x,
	y,
	count,
	step,
}: {
	x: number
	y: number
	count: number
	step: number
}) {
	return (
		<g>
			{Array.from({ length: count }, (_, i) => x + i * step).map((left, i) => (
				<use
					key={left}
					href="#grove-tree"
					transform={`translate(${left} ${y + ((i * 23) % 17)}) scale(${0.6 + ((i * 11) % 7) / 11})`}
				/>
			))}
		</g>
	)
}

export function Campus() {
	return (
		<svg viewBox="0 0 1440 800" preserveAspectRatio="none">
			<title>Khuôn viên trường bên vịnh</title>
			<defs>
				<g id="grove-tree">
					<path d="M-4 0 0-85 4 0Z" fill="var(--steel)" />
					<path
						d="M-16-34Q-57-36-40-74Q-46-99-18-101Q-2-126 20-101Q47-92 38-68Q62-40 24-38L6-30Z"
						fill="var(--leaf)"
					/>
					<path
						d="M-39-65Q-50-97-18-101Q-1-126 19-101Q39-100 39-81L21-83 5-73-13-76Z"
						fill="var(--canopy)"
					/>
					<path
						d="M-3-30 -22-67 -3-43 4-76 4-47 20-60 2-30Z"
						fill="var(--steel)"
					/>
				</g>
				<g id="college-wing">
					<path fill="var(--glass)" d="M0 320h336v248H0Z" />
					{[0, 46, 92, 138, 184].map((floor) => (
						<g key={floor} transform={`translate(0 ${floor})`}>
							<path fill="var(--ivory)" d="M-7 320h348v11H-7z" />
							<path fill="url(#offices)" opacity=".48" d="M2 334h334v27H2z" />
						</g>
					))}
					<path
						stroke="var(--ivory)"
						strokeWidth="9"
						d="M6 320v251m64-251v251m64-251v251m64-251v251m64-251v251m64-251v251"
					/>
					<path fill="var(--steel)" d="M-12 321v-12h348v12z" />
				</g>
			</defs>
			<path fill="var(--island)" d="M-100 555Q710 469 1540 560V900H-100Z" />
			<path fill="var(--paving)" d="M393 538H644L1317 800H-250Z" />
			<path
				d="M481 542 182 800M548 542l255 258M-100 744H1500M65 675h1040M238 604h649"
				stroke="var(--glass)"
				strokeWidth="2"
				opacity=".5"
			/>
			<Trees x={-20} y={531} count={23} step={68} />
			<g transform="translate(-226 0)">
				<use href="#college-wing" x="325" />
				<use href="#college-wing" x="778" />
				<path fill="var(--steel)" d="M600 227h240v346H600z" />
				<path fill="var(--ivory)" d="M587 220h266v14H587zm19 18h228v310H606z" />
				<path fill="var(--glass)" d="M625 292h190v260H625z" />
				<path fill="url(#offices)" opacity=".48" d="M630 293h180v264H630Z" />
				<path
					d="M645 293v260m29-260v260m30-260v260m32-260v260m30-260v260m29-260v260"
					stroke="var(--ivory)"
					strokeWidth="6"
				/>
				<path fill="var(--steel)" d="M669 476h102v79H669z" />
				<path
					fill="var(--ivory)"
					d="M558 461h324v19H558zm33 22h10v72h-10zm246 0h10v72h-10z"
				/>
				<path
					fill="var(--glass)"
					d="M601 552h238v9H601zm-15 12h268v9H586zm-15 12h298v9H571z"
				/>
				<path stroke="var(--steel)" strokeWidth="4" d="M720 220v-89" />
				<path
					fill="#e35651"
					d="M722 136q15-11 39 0t37-1v42q-16 10-39 1t-37 0Z"
				/>
				<path fill="#ffde89" d="m756 143 3 9h10l-8 6 3 9-8-5-8 5 3-9-8-6h10Z" />
				<text
					x="720"
					y="278"
					fill="var(--steel)"
					fontSize="35"
					textAnchor="middle"
					fontWeight="700"
					letterSpacing="5"
				>
					HUMG
				</text>
			</g>
			<Trees x={-40} y={565} count={6} step={60} />
			<Trees x={685} y={566} count={14} step={55} />
			<path
				fill="var(--leaf)"
				d="M-120 595H262L-40 731ZM798 595H1560V800h-242Z"
			/>
			<Trees x={-60} y={649} count={4} step={60} />
			<Trees x={1050} y={661} count={7} step={63} />
		</svg>
	)
}

export function Monument() {
	return (
		<svg viewBox="0 0 1440 800" preserveAspectRatio="none">
			<title>Biểu tượng Olympic tại quảng trường</title>
			<g transform="translate(1015 510)">
				<ellipse cy="158" rx="252" ry="43" fill="var(--steel)" />
				<ellipse cy="147" rx="252" ry="40" fill="var(--paving)" />
				<ellipse cy="134" rx="219" ry="35" fill="var(--glass)" />
				<ellipse cy="122" rx="219" ry="33" fill="var(--ivory)" />
				<path fill="var(--steel)" d="M-109 11H109l29 113q-135 25-276 0Z" />
				<path fill="var(--glass)" d="M-105 15H51l9 118q-150-2-190-11Z" />
				<path fill="var(--ivory)" d="M-129-6h258v22h-258z" />
				<path fill="#e98646" d="M-148-6-21-241 21-164-66-6Z" />
				<path fill="#ffd994" d="M-148-6-21-241l15 27L-116-6Z" />
				<path fill="var(--steel)" d="m-21-241 49-28L169-6h-84Z" />
				<path fill="var(--lit)" d="M-21-241 25-216 140-6H96Z" />
				<path fill="var(--ivory)" d="M-42-6 1-91 46-6Z" />
				<path
					d="M-152-73Q-252-4-83-69T176-197Q196-225 98-194"
					stroke="#f6bb72"
					strokeWidth="13"
					fill="none"
				/>
				<text
					y="96"
					textAnchor="middle"
					fontSize="34"
					fill="var(--ivory)"
					fontWeight="700"
					letterSpacing="4"
				>
					OLYMPIC
				</text>
			</g>
		</svg>
	)
}

export function Gate() {
	return (
		<svg viewBox="0 0 1440 800" preserveAspectRatio="none">
			<title>Cổng trường Đại học Mỏ – Địa chất</title>
			<defs>
				<g id="pillar">
					<path fill="var(--steel)" d="M-45 0v-372l62-12 35 14V0Z" />
					<path fill="var(--ivory)" d="M-45 0v-372l62-12V0Z" />
					<path fill="var(--glass)" d="M-32-328l33-8v281h-33z" />
					<path fill="var(--lit)" d="M-25-304h4v235h-4z" />
					<path fill="var(--steel)" d="M-56-46H60V0H-56Z" />
				</g>
			</defs>
			<Trees x={12} y={665} count={7} step={54} />
			<Trees x={1120} y={657} count={7} step={57} />
			<use href="#pillar" x="450" y="680" />
			<use href="#pillar" x="990" y="680" />
			<path
				d="M346 275Q720 192 1094 275v69Q720 279 346 344Z"
				fill="var(--steel)"
			/>
			<path
				d="M328 255Q720 162 1112 255v16Q720 188 328 271Z"
				fill="var(--ivory)"
			/>
			<path id="entrance-sign" d="M380 319Q720 258 1060 319" fill="none" />
			<text fontSize="29" fill="var(--lit)" fontWeight="700" letterSpacing="1">
				<textPath href="#entrance-sign" textAnchor="middle" startOffset="50%">
					TRƯỜNG ĐẠI HỌC MỎ – ĐỊA CHẤT
				</textPath>
			</text>
		</svg>
	)
}
