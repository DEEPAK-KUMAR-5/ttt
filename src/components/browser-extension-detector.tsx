"use client";

import { useEffect, useState } from "react";

export function BrowserExtensionDetector() {
	const [hasExtensions, setHasExtensions] = useState(false);
	const [extensionList, setExtensionList] = useState<string[]>([]);

	useEffect(() => {
		// Check for common browser extensions that might interfere
		const checkExtensions = () => {
			const extensions: string[] = [];

			// Check for ad blockers
			if (typeof window !== "undefined") {
				// Check for uBlock Origin
				if ((window as unknown as Record<string, unknown>).uBlockOrigin) {
					extensions.push("uBlock Origin");
				}

				// Check for AdBlock
				if ((window as unknown as Record<string, unknown>).adblock) {
					extensions.push("AdBlock");
				}

				// Check for Privacy Badger
				if ((window as unknown as Record<string, unknown>).privacyBadger) {
					extensions.push("Privacy Badger");
				}

				// Check for Ghostery
				if ((window as unknown as Record<string, unknown>).ghostery) {
					extensions.push("Ghostery");
				}

				// Check for common ad blocker selectors
				const adBlockerSelectors = [
					'[id*="google_ads"]',
					'[class*="ad-"]',
					'[id*="ad-"]',
					'[class*="ads-"]',
					'[id*="ads-"]',
				];

				adBlockerSelectors.forEach((selector) => {
					try {
						const elements = document.querySelectorAll(selector);
						if (elements.length > 0) {
							extensions.push("Generic Ad Blocker");
						}
					} catch (e) {
						// Ignore selector errors
					}
				});

				// Check for browser-specific extensions
				if (navigator.userAgent.includes("Chrome")) {
					// Chrome extensions
					if (
						(window as unknown as Record<string, unknown>).chrome &&
						(
							(window as unknown as Record<string, unknown>).chrome as {
								runtime?: unknown;
							}
						).runtime
					) {
						extensions.push("Chrome Extension");
					}
				} else if (navigator.userAgent.includes("Firefox")) {
					// Firefox extensions
					if (
						(window as unknown as Record<string, unknown>).browser &&
						(
							(window as unknown as Record<string, unknown>).browser as {
								runtime?: unknown;
							}
						).runtime
					) {
						extensions.push("Firefox Extension");
					}
				}
			}

			setExtensionList(extensions);
			setHasExtensions(extensions.length > 0);
		};

		// Check immediately
		checkExtensions();

		// Check again after a delay to catch late-loading extensions
		const timer = setTimeout(checkExtensions, 2000);

		return () => clearTimeout(timer);
	}, []);

	if (!hasExtensions) return null;

	return (
		<div className='fixed top-4 right-4 z-50 max-w-sm'>
			<div className='bg-yellow-500/90 text-black p-4 rounded-lg shadow-lg border border-yellow-600'>
				<div className='flex items-start space-x-3'>
					<div className='flex-shrink-0'>
						<svg
							className='w-5 h-5 text-yellow-800'
							fill='currentColor'
							viewBox='0 0 20 20'
						>
							<path
								fillRule='evenodd'
								d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
								clipRule='evenodd'
							/>
						</svg>
					</div>
					<div className='flex-1'>
						<h3 className='text-sm font-medium text-yellow-900'>
							Browser Extensions Detected
						</h3>
						<p className='mt-1 text-xs text-yellow-800'>
							The following extensions may interfere with AltitudePrep:
						</p>
						<ul className='mt-2 text-xs text-yellow-800 space-y-1'>
							{extensionList.map((ext, index) => (
								<li key={index} className='flex items-center'>
									<span className='w-2 h-2 bg-yellow-600 rounded-full mr-2'></span>
									{ext}
								</li>
							))}
						</ul>
						<div className='mt-3 text-xs text-yellow-700'>
							💡 Try disabling these extensions temporarily for better
							performance.
						</div>
					</div>
					<button
						onClick={() => setHasExtensions(false)}
						className='flex-shrink-0 text-yellow-800 hover:text-yellow-900'
					>
						<svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
							<path
								fillRule='evenodd'
								d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
								clipRule='evenodd'
							/>
						</svg>
					</button>
				</div>
			</div>
		</div>
	);
}
