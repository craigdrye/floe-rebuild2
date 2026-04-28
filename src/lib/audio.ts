let audioContext: AudioContext | null = null

export function getAudioContext() {
  audioContext ??= new AudioContext()
  return audioContext
}

export function playTone(
  frequency: number,
  start: number,
  duration: number,
  volume = 0.08,
  type: OscillatorType = 'sine'
) {
  const context = getAudioContext()
  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.03)
}

export function playSuccessSound() {
  const context = getAudioContext()
  const now = context.currentTime
  playTone(523.25, now, 0.13, 0.06)
  playTone(659.25, now + 0.09, 0.13, 0.065)
  playTone(783.99, now + 0.18, 0.18, 0.075)
}

export function playWrongSound() {
  const context = getAudioContext()
  const now = context.currentTime
  const sounds = [
    () => {
      playTone(220, now, 0.09, 0.055, 'square')
      playTone(146.83, now + 0.1, 0.16, 0.06, 'sawtooth')
    },
    () => {
      playTone(180, now, 0.05, 0.05, 'triangle')
      playTone(160, now + 0.06, 0.05, 0.05, 'triangle')
      playTone(140, now + 0.12, 0.1, 0.05, 'triangle')
    },
    () => {
      playTone(98, now, 0.18, 0.06, 'sawtooth')
      playTone(123.47, now + 0.03, 0.14, 0.035, 'square')
    },
    () => {
      playTone(330, now, 0.06, 0.045, 'square')
      playTone(247, now + 0.08, 0.06, 0.045, 'square')
      playTone(185, now + 0.16, 0.12, 0.045, 'square')
    },
    () => {
      playTone(261.63, now, 0.07, 0.05, 'triangle')
      playTone(207.65, now + 0.07, 0.07, 0.05, 'triangle')
      playTone(164.81, now + 0.14, 0.12, 0.05, 'triangle')
    },
    () => {
      playTone(392, now, 0.04, 0.04, 'square')
      playTone(196, now + 0.05, 0.16, 0.05, 'square')
    },
    () => {
      playTone(110, now, 0.08, 0.05, 'sawtooth')
      playTone(116.54, now + 0.08, 0.08, 0.045, 'sawtooth')
      playTone(103.83, now + 0.16, 0.12, 0.04, 'sawtooth')
    },
    () => {
      playTone(277.18, now, 0.05, 0.05, 'triangle')
      playTone(138.59, now + 0.07, 0.2, 0.055, 'sawtooth')
    },
  ]

  sounds[Math.floor(Math.random() * sounds.length)]()
}
