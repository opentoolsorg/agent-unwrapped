import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';

const Hello: React.FC = () => {
	return (
		<AbsoluteFill
			style={{
				backgroundColor: '#0b0f19',
				justifyContent: 'center',
				alignItems: 'center',
			}}
		>
			<h1
				style={{
					color: '#f4f4f5',
					fontFamily:
						'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
					fontSize: 56,
					fontWeight: 700,
					margin: 0,
				}}
			>
				Agent Wrapped
			</h1>
		</AbsoluteFill>
	);
};

export const RemotionRoot: React.FC = () => {
	return (
		<Composition
			id="Hello"
			component={Hello}
			durationInFrames={90}
			fps={30}
			width={1080}
			height={1920}
		/>
	);
};