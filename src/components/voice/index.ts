/**
 * Voice Components
 *
 * Speech input and feedback components.
 * Note: LocalVoiceInput disabled - transformers.js has Node.js compatibility issues in renderer
 */

export { VoiceInput } from './VoiceInput'
export type { VoiceInputProps } from './VoiceInput'

// Disabled: transformers.js requires Node.js 'fs' module
// export { LocalVoiceInput } from './LocalVoiceInput'
// export type { LocalVoiceInputProps } from './LocalVoiceInput'

export { VoiceIndicator } from './VoiceIndicator'
export type { VoiceIndicatorProps, VoiceState } from './VoiceIndicator'
