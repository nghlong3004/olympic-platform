// The skyline and the bridge share one coordinate system so the crossing
// seen across the bay can become the foreground on the next leg.
export function Harbor() {
	return (
		<svg viewBox="0 0 1440 800" preserveAspectRatio="none" className="harbor">
			<title>Thành phố giữa hai vịnh biển</title>
			<defs>
				<linearGradient id="sea" x2="0" y2="1">
					<stop stopColor="var(--surf)" />
					<stop offset=".48" stopColor="var(--sea)" />
					<stop offset="1" stopColor="var(--deep)" />
				</linearGradient>
				<linearGradient id="facade" x2=".35" y2="1">
					<stop stopColor="var(--ivory)" />
					<stop offset="1" stopColor="var(--glass)" />
				</linearGradient>
				<linearGradient id="hills" x2="0" y2="1">
					<stop stopColor="var(--hill)" />
					<stop offset="1" stopColor="var(--mist)" />
				</linearGradient>
				<pattern
					id="offices"
					width="14"
					height="22"
					patternUnits="userSpaceOnUse"
				>
					<path
						fill="var(--pane)"
						d="M1 1h5v6H1zM8 1h5v6H8zM1 12h5v6H1zM8 12h5v6H8z"
					/>
					<path fill="var(--lit)" d="M8 1h5v6H8zM1 12h5v6H1z" />
				</pattern>
				<pattern
					id="wharves"
					width="103"
					height="91"
					patternUnits="userSpaceOnUse"
				>
					<path
						fill="var(--ivory)"
						d="M0 30V5h15v25h10V15h24v15h27V3h18v27zm8 46V45h7v8h25V36h22v40h9V51h30v25z"
					/>
					<path
						fill="var(--pane)"
						d="M2 8h9v20H2zm24 10h20v9H26zm16 23h14v33H42zm36-36h8v22h-8z"
					/>
					<path
						stroke="var(--lit)"
						strokeWidth="3"
						strokeDasharray="4 4 8"
						d="M3 14h10m30 38h14m19 10h23M5 84h77"
					/>
				</pattern>
				<pattern
					id="ripples"
					width="200"
					height="44"
					patternUnits="userSpaceOnUse"
				>
					<path
						fill="var(--foam)"
						d="m4 3 66 1-32 1zm20 26 41-2 38 2zm100-8 75-1-47 2zm-53-9 63-1-48 3zm38 23 24 1-6 2z"
					/>
				</pattern>
				<g id="block">
					<path fill="url(#facade)" d="M0 0v-90l32-7V0z" />
					<path fill="var(--steel)" d="M32-97l17 8V0H32z" />
					<path
						fill="url(#offices)"
						opacity=".58"
						d="M2-87l27-6v88H2zM35-92l11 6v80H35z"
					/>
					<path fill="var(--ivory)" d="M0-90v-3l32-7 17 8v3l-17-8z" />
				</g>
				<g id="district">
					<use href="#block" transform="translate(0 0) scale(.52 .65)" />
					<use href="#block" transform="translate(28 0) scale(.67 1.15)" />
					<use href="#block" transform="translate(51 0) scale(.42 .71)" />
					<use href="#block" transform="translate(76 0) scale(.63 .35)" />
					<use href="#block" transform="translate(115 0) scale(.47 .81)" />
				</g>
				<g id="sail">
					<path
						fill="var(--ivory)"
						d="M0 0h37l-6 4H6zM21-4V-38L3-4zm3 0v-26l10 26z"
					/>
					<path fill="var(--foam)" d="M0 6h36L-9 8z" />
				</g>
			</defs>
			<g fill="var(--ivory)" opacity=".54">
				<path d="M-5 161q44-8 100-5 28-36 62-10 37-12 57 8l143 9ZM731 129l116-12q39-35 82-8 42-17 65 7l133 11Z" />
				<path d="m482 181 132-5 71 7zm628-81 201-11 108 16z" />
			</g>
			<path
				fill="url(#hills)"
				d="M0 241l100-29 34 12 57-34 49 21 31-10 66 61 70-33 38 19 105-52 49 20 30-4 104 35 48-25 31 7 106-45 87 52 62-25 103 22 70-64 46 32 23-7 131 36v116H0Z"
			/>
			<path
				fill="var(--mist)"
				opacity=".68"
				d="M0 241l100-29-12 11 16-5-36 18 123-46-13 20 13-8-18 23zm279 22 71-24-13 23 18-11-22 21zm457-7 182-72-31 30 27-12-65 40zm372-2 132-85-37 47 16-12-60 44z"
			/>
			<path
				fill="var(--hill)"
				opacity=".65"
				d="m0 266 92-56 54 37 44-13 102 61 144-31 47 7 119-22 170 47 45-22 49 8 80-30 60 16 109-14 125 18 119-50 81 56v56H0Z"
			/>
			<path fill="url(#sea)" d="M0 310h1440v490H0z" />
			<path fill="url(#ripples)" opacity=".57" d="M0 316h1440v484H0z" />
			<path
				d="M0 305h1440v18Q698 322 755 375Q801 405 1056 405Q1290 410 1440 496v96Q1280 468 1024 453Q695 430 460 427T0 626Z"
				fill="var(--island)"
			/>
			<path
				d="M0 304h1440v12Q720 322 752 377Q789 416 1056 412L1440 500v64Q1290 454 1024 443T454 420Q201 429 0 586Z"
				fill="url(#wharves)"
				opacity=".42"
			/>
			<path
				d="M1440 322Q701 325 755 375Q801 405 1056 405Q1290 410 1440 496M0 626Q218 417 460 427T1024 453Q1280 468 1440 592"
				fill="none"
				stroke="var(--foam)"
				strokeWidth="4"
			/>
			<g opacity=".77">
				{Array.from({ length: 15 }, (_, i) => i * 98).map((left, i) => (
					<use
						key={left}
						href="#district"
						transform={`translate(${left} 322) scale(.68 ${0.23 + ((i * 7) % 5) * 0.065})`}
					/>
				))}
			</g>
			<use href="#district" transform="translate(348 406) scale(.92 .66)" />
			<use href="#district" transform="translate(480 418) scale(.82 1.22)" />
			<use href="#district" transform="translate(619 408) scale(.97 .81)" />
			<use href="#district" transform="translate(740 427) scale(.83 .42)" />
			<use href="#district" transform="translate(856 434) scale(.91 .66)" />
			<use href="#district" transform="translate(983 443) scale(1.05 .86)" />
			<use href="#district" transform="translate(1130 460) scale(1.1 .73)" />
			<use href="#district" transform="translate(1290 498) scale(1.25 1.38)" />
			<path
				fill="var(--foam)"
				opacity=".58"
				d="m414 450 145 3-114 8 44 6-30 4 74 5-93 2zm531 12 203 10-149 4 68 9-48-1 90 9-114-5z"
			/>
			<g className="sailing">
				<use href="#sail" x="982" y="531" />
				<use href="#sail" transform="translate(1150 563) scale(.58)" />
				<use href="#sail" transform="translate(315 514) scale(.75)" />
			</g>
			<path fill="var(--island)" d="M1440 520q-92 102-315 136T615 800h825z" />
			<path
				d="M1440 520q-92 102-315 136T615 800"
				fill="none"
				stroke="var(--surf)"
				strokeWidth="12"
			/>
		</svg>
	)
}

export function Crossing() {
	return (
		<svg viewBox="0 0 1440 800" preserveAspectRatio="none">
			<title>Cầu dây văng qua vịnh</title>
			<defs>
				<g id="pylon">
					<path fill="var(--steel)" d="M-25 76-6-187h18L30 76H15L4-84-10 76Z" />
					<path
						fill="var(--ivory)"
						d="M-25 76-8-188H3L-14 76ZM3-188h5L24 76h-8Z"
					/>
					<path
						d="M-7-104h21m-24 44h26"
						fill="none"
						stroke="var(--ivory)"
						strokeWidth="7"
					/>
					<path d="M-37 74h78v14h-78z" fill="var(--steel)" />
					<path d="M-38 74h78" stroke="var(--ivory)" strokeWidth="6" />
					<path d="M-5-186h13" stroke="var(--lit)" strokeWidth="5" />
					{[183, 164, 145, 126, 107, 88, 69, 50].map((span, i) => (
						<path
							key={span}
							d={`M${-span} 0L0 ${-174 + i * 12}L${span} 0`}
							stroke="var(--cable)"
							strokeWidth="2"
							fill="none"
						/>
					))}
					<path
						d="M-31 97h75l-69 4 38 7h-35l39 10-35-2"
						fill="var(--deep)"
						opacity=".48"
					/>
				</g>
			</defs>
			<g transform="rotate(-4 720 600)">
				<path d="M-40 609h1520" stroke="var(--steel)" strokeWidth="12" />
				<path d="M-40 600h1520" stroke="var(--ivory)" strokeWidth="7" />
				<path
					d="M-40 600h1520"
					stroke="var(--lit)"
					strokeWidth="4"
					strokeDasharray="3 20"
				/>
				<g className="crossing-traffic">
					<path fill="var(--ivory)" d="M0 584h126l14 12H0Z" />
					<path
						stroke="var(--steel)"
						strokeWidth="6"
						strokeDasharray="12 3"
						d="M1 590h128"
					/>
					<path fill="var(--lit)" d="M132 592h6v4h-6z" />
				</g>
				<use href="#pylon" x="300" y="598" />
				<use href="#pylon" x="668" y="598" />
				<use href="#pylon" x="1036" y="598" />
			</g>
		</svg>
	)
}
