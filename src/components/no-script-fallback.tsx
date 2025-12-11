export function NoScriptFallback() {
	return (
		<noscript>
			<div className='min-h-screen bg-black text-white flex items-center justify-center p-6'>
				<div className='text-center max-w-md'>
					<h1 className='text-2xl font-bold text-yellow-400 mb-4'>
						JavaScript Required
					</h1>
					<p className='text-slate-300 mb-4'>
						AltitudePrep requires JavaScript to function properly. Please enable
						JavaScript in your browser or disable any browser extensions that
						might be blocking it.
					</p>
					<div className='space-y-2 text-sm text-slate-400'>
						<p>Common issues:</p>
						<ul className='list-disc list-inside space-y-1'>
							<li>JavaScript is disabled in your browser</li>
							<li>Ad blockers or privacy extensions are interfering</li>
							<li>Browser security settings are too restrictive</li>
							<li>Corporate firewall is blocking JavaScript</li>
						</ul>
					</div>
					<div className='mt-6 p-4 bg-yellow-400/10 border border-yellow-400/20 rounded-lg'>
						<p className='text-yellow-400 text-sm'>
							💡 Tip: Try disabling browser extensions temporarily to see if
							that resolves the issue.
						</p>
					</div>
				</div>
			</div>
		</noscript>
	);
}

