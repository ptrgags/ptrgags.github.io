<script setup lang="ts">
import { download_file } from '../../lib/dom/download_file.ts'
import { Rational } from '../../lib/math/Rational.ts'
import { encode_midi_file } from '../../lib/midi/encode_midi.ts'
import { MIDIMessage, MIDIMetaEvent, MIDIProgramChangeMessage } from '../../lib/midi/MIDIEvent.ts'
import { MIDIFile, MIDIFormat, MIDIHeader } from '../../lib/midi/MIDIFile.ts'
import { RelativeTimingTrack, type EventList } from '../../lib/midi/MIDITrack.ts'
import { C3, C4, C5 } from '../../lib/music/pitches.ts'
import { Velocity } from '../../lib/music/Velocity.ts'

const PITCHES = [C3, C4, C5]
// Hold each note for 2 bars and release for 1
const DURATION = new Rational(2)
const RELEASE = new Rational(1)
const PPQ = MIDIHeader.DEFAULT_TICKS_PER_QUARTER
const DURATION_TICKS = DURATION.real * 4 * PPQ
const RELEASE_TICKS = RELEASE.real * 4 * PPQ

function download() {
  const events: EventList = []

  // The keyboard I want to sample from only has a single channel
  const CHANNEL = 1
  for (let i = 0; i < 128; i++) {
    const prog_change = MIDIMessage.program_change(CHANNEL, i)
    events.push([RELEASE_TICKS, prog_change])
    PITCHES.forEach((pitch) => {
      const note_on = MIDIMessage.note_on(CHANNEL, pitch, Velocity.FFF)
      const note_off = MIDIMessage.note_off(CHANNEL, pitch)
      events.push([0, note_on], [DURATION_TICKS, note_off])
    })
  }

  const midi = new MIDIFile(new MIDIHeader(MIDIFormat.SINGLE_TRACK, 1), [
    new RelativeTimingTrack(events),
  ])

  const file = encode_midi_file(midi, 'sample-instruments.mid')
  download_file(file)
}
</script>

<template>
  <button @click="download">YoU wOuLdNt DoWnLoAd A mIdI</button>
</template>
