import type tokensJson from './tokens.json';

export declare const tokens: typeof tokensJson;
export default tokens;

export declare const CSS_PREFIX: string;
export declare function storyRootBlock(): string;
export declare function storyRootVariables(): string;
export declare function toCssCustomProperties(input: Record<string, unknown>): string;
export declare function toCssRootBlock(input: Record<string, unknown>): string;

export declare const VIDEO_FORMATS: Readonly<Record<string, { width: number; height: number; fps: number }>>;
export declare function getSafeArea(format: string): { top: number; right: number; bottom: number; left: number };
export declare function getVideoFormat(format: string): { width: number; height: number; fps: number };
export declare function msToFrames(ms: number, fps: number): number;
export declare function videoTheme(): Record<string, unknown>;

export declare function chartPalette(): string[];
export declare function agentColor(agentId: string): string;
export declare function heatmapScale(): string[];
export declare function kineticGradient(angle?: number): string;
export declare function reducedMotionQuery(): string;