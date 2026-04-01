// Type declarations for Google's <model-viewer> web component
// Loaded via <script> in index.html, no npm package needed

declare namespace JSX {
    interface IntrinsicElements {
        'model-viewer': React.DetailedHTMLProps<
            React.HTMLAttributes<HTMLElement> & {
                src?: string;
                'ios-src'?: string;
                alt?: string;
                ar?: boolean;
                'ar-modes'?: string;
                'ar-scale'?: string;
                'environment-image'?: string;
                'shadow-intensity'?: string;
                'camera-controls'?: boolean;
                'auto-rotate'?: boolean;
                'auto-rotate-delay'?: string;
                'rotation-per-second'?: string;
                'interaction-prompt'?: string;
                poster?: string;
                loading?: 'auto' | 'lazy' | 'eager';
                reveal?: 'auto' | 'interaction' | 'manual';
            },
            HTMLElement
        >;
    }
}
