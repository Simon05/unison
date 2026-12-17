// Fonts come from npm through @unison/tokens: no third-party request, no late swap in the page or the preview frames.
import '@unison/tokens/fonts';
import inter400 from '@fontsource/inter/files/inter-latin-400-normal.woff2?url';
import inter500 from '@fontsource/inter/files/inter-latin-500-normal.woff2?url';
import inter600 from '@fontsource/inter/files/inter-latin-600-normal.woff2?url';

export const PRELOAD = [inter400, inter500, inter600];
