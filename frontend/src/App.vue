<script setup>
import { NCard, NConfigProvider, NGlobalStyle, NLayout, NLayoutContent, NText } from 'naive-ui'

import DataChart from './components/DataChart.vue'
import { useDataSocket } from './composables/useDataSocket'

const { dataPoints } = useDataSocket()
</script>

<template>
  <NConfigProvider>
    <NGlobalStyle />
    <NLayout>
      <NLayoutContent content-style="padding: 24px;">
        <NCard title="Reāllaika datu grafiks">
          <DataChart :data-points="dataPoints" />
          <template #footer>
            <NText depth="3">Attēloti pēdējie {{ dataPoints.length }} datu punkti.</NText>
          </template>
        </NCard>
      </NLayoutContent>
    </NLayout>
  </NConfigProvider>
</template>
