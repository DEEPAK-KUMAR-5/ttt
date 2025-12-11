"use client";

import * as React from "react";

type Tilt3DProps = {
	children: React.ReactNode;
	className?: string;
	intensity?: number; // 0..1 scale
	maxTiltDeg?: number; // degrees
	perspectivePx?: number;
};

export function Tilt3D({
	children,
	className,
	intensity = 0.9,
	maxTiltDeg = 10,
	perspectivePx = 900,
}: Tilt3DProps) {
	const ref = React.useRef<HTMLDivElement | null>(null);
	const frame = React.useRef<number | null>(null);
	const targetTilt = React.useRef({ rx: 0, ry: 0 });

	const schedule = React.useCallback(() => {
		if (frame.current != null) return;
		frame.current = requestAnimationFrame(() => {
			frame.current = null;
			const el = ref.current;
			if (!el) return;
			const { rx, ry } = targetTilt.current;
			// Use transform3d for better performance
			el.style.transform = `perspective(${perspectivePx}px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
		});
	}, [perspectivePx]);

	const onMove = React.useCallback(
		(e: React.MouseEvent) => {
			const el = ref.current;
			if (!el) return;
			const rect = el.getBoundingClientRect();
			const cx = rect.left + rect.width / 2;
			const cy = rect.top + rect.height / 2;
			const dx = (e.clientX - cx) / (rect.width / 2);
			const dy = (e.clientY - cy) / (rect.height / 2);
			// clamp -1..1
			const nx = Math.max(-1, Math.min(1, dx));
			const ny = Math.max(-1, Math.min(1, dy));
			targetTilt.current = {
				ry: nx * maxTiltDeg * intensity,
				rx: -ny * maxTiltDeg * intensity,
			};
			schedule();
		},
		[maxTiltDeg, intensity, schedule]
	);

	const onLeave = React.useCallback(() => {
		targetTilt.current = { rx: 0, ry: 0 };
		schedule();
	}, [schedule]);

	return (
		<div
			ref={ref}
			className={className}
			onMouseMove={onMove}
			onMouseLeave={onLeave}
			style={{ transformStyle: "preserve-3d", willChange: "transform" }}
		>
			{children}
		</div>
	);
}
