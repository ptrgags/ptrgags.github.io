<script setup lang="ts">
import { ref, type Ref } from 'vue'
import { decode_wav } from '../../lib/wav/decode_wav.ts'
import { WavAudioFormat, type WavHeader } from '../../lib/wav/WavHeader.ts'

const header: Ref<WavHeader | undefined> = ref(undefined)

async function import_wav(e: Event) {
  const input = e.target as HTMLInputElement

  const files = input.files
  if (!files) {
    throw new Error('please choose a .wav file')
  }

  const file = files[0]
  const wav_buffer = await file.arrayBuffer()
  const wav_file = decode_wav(wav_buffer)
  header.value = wav_file.header
}
</script>

<template>
  <label for="import">Import WAV file</label>
  <input type="file" name="import" accept="audio/wav" @input="import_wav" />
  <table v-if="header">
    <thead>
      <tr>
        <th>Field</th>
        <th>Value</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Format</td>
        <td>{{ WavAudioFormat[header.audio_format] }}</td>
      </tr>
      <tr>
        <td>Channel Count</td>
        <td>{{ header.channel_count }}</td>
      </tr>
      <tr>
        <td>Sample Rate</td>
        <td>{{ header.sample_rate }}</td>
      </tr>
      <tr>
        <td>bits_per_sample</td>
        <td>{{ header.bits_per_sample }}</td>
      </tr>
    </tbody>
  </table>
</template>
