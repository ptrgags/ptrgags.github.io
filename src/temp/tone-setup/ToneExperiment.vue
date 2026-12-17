<script setup lang="ts">
import * as Tone from 'tone'
import { ref } from 'vue'
import { SoundSystem } from '../../lib/sound/SoundSystem.ts'

const SOUND = new SoundSystem()
SOUND.register_music('metronome', {
  loop: [0, 1],
  schedule: () => {
    const synth = new Tone.Synth().toDestination()
    const part = new Tone.Part(
      (time, note) => {
        synth.triggerAttackRelease(note, '8n', time)
      },
      [
        [0, 'C4'],
        ['0:1', 'C3'],
        ['0:2', 'C3'],
        ['0:3', 'C3'],
      ],
    ).start(0)
    return [part]
  },
})

SOUND.register_music('another', {
  loop: [0, 3],
  schedule: () => {
    const synth = new Tone.Synth({ oscillator: { type: 'pulse' } }).toDestination()
    const part = new Tone.Part(
      (time, note) => {
        synth.triggerAttackRelease(note, '8n', time)
      },
      [
        ['0:0', 'C4'],
        ['0:1', 'D4'],
        ['0:2', 'C4'],
        ['0:3', 'E4'],
        ['1:0', 'C4'],
        ['1:1', 'F4'],
        ['1:2', 'C4'],
        ['1:3', 'G4'],
      ],
    ).start(0)

    const synth2 = new Tone.Synth({ oscillator: { type: 'sawtooth' } }).toDestination()
    const part2 = new Tone.Part(
      (time, note) => {
        synth2.triggerAttackRelease(note, '4n', time)
      },
      [
        ['0:0', 'G4'],
        ['0:1', 'F4'],
        ['0:2', 'E4'],
        ['0:3', 'D4'],
      ],
    ).start('2:0')
    return [part, part2]
  },
})

SOUND.register_sfx('beep', {
  schedule: (time: number) => {
    const synth = new Tone.Synth({ oscillator: { type: 'pulse' } }).toDestination()
    synth.triggerAttackRelease('C5', '8n', time)
    synth.triggerAttackRelease('G4', '8n', '+4n')
  },
})

const sound_on = ref(false)

function every_frame(callback: () => void) {
  function inner() {
    callback()
    requestAnimationFrame(inner)
  }
  requestAnimationFrame(inner)
}

async function start_audio() {
  await SOUND.init()
  sound_on.value = true
  every_frame(update_time)
}

const time = ref('0.000')

function update_time() {
  time.value = SOUND.time_beats.toFixed(3)
}
</script>

<template>
  <button v-if="!sound_on" @click="start_audio">Begin</button>
  <button v-if="sound_on" @click="SOUND.play_music('metronome')">Metronome</button>
  <button v-if="sound_on" @click="SOUND.play_music('another')">Another Tune</button>
  <button v-if="sound_on" @click="SOUND.play_sfx('beep')">Beep</button>
  <button v-if="sound_on" @click="SOUND.stop()">STOP!</button>

  <button @click="update_time">Current Ticks</button>
  <div>{{ time }}</div>
</template>
