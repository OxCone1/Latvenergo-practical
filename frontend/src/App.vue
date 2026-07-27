<script setup>
import { computed } from 'vue'
import {
  NCard,
  NConfigProvider,
  NGlobalStyle,
  NLayout,
  NLayoutContent,
  NSpace,
  NTag,
  NText,
} from 'naive-ui'

import DataChart from './components/DataChart.vue'
import { useDataSocket } from './composables/useDataSocket'

const { dataPoints, isConnected, lastUpdated } = useDataSocket()

const lastUpdatedText = computed(() => {
  if (!lastUpdated.value) return 'Nav datu'

  return new Date(lastUpdated.value).toLocaleTimeString('lv-LV')
})
</script>

<template>
  <NConfigProvider>
    <NGlobalStyle />
    <NLayout>
      <NLayoutContent content-style="padding: 24px;">
        <NCard title="Reāllaika datu grafiks">
          <template #header-extra>
            <NTag :type="isConnected ? 'success' : 'error'" :bordered="false">
              {{ isConnected ? 'Savienots' : 'Nav savienojuma' }}
            </NTag>
          </template>
          <DataChart :data-points="dataPoints" />
          <template #footer>
            <NSpace justify="space-between">
              <!-- <NText depth="3">Attēloti pēdējie {{ dataPoints.length }} datu punkti.</NText> -->
              <NText depth="3">Pēdējoreiz atjaunots: {{ lastUpdatedText }}</NText>
            </NSpace>
          </template>
        </NCard>
      </NLayoutContent>
    </NLayout>
  </NConfigProvider>
</template>
