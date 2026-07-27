<script setup>
import { computed, ref } from 'vue'
import {
  NButton,
  NCard,
  NConfigProvider,
  NGlobalStyle,
  NLayout,
  NLayoutContent,
  NPopconfirm,
  NSpace,
  NTag,
  NText,
} from 'naive-ui'

import DataChart from './components/DataChart.vue'
import { useDataSocket } from './composables/useDataSocket'

const { dataPoints, isConnected, lastUpdated, purge } = useDataSocket()

const isPurging = ref(false)
const hasPurgeFailed = ref(false)

const historicalCount = computed(
  () => dataPoints.value.filter(({ historical }) => historical).length,
)
const generatedCount = computed(() => dataPoints.value.length - historicalCount.value)

const summaryText = computed(() => (dataPoints.value.length
  ? `Attēloti pēdējie ${dataPoints.value.length} datu punkti:`
  : 'Nav datu punktu.'))

const lastUpdatedText = computed(() => {
  if (!lastUpdated.value) return 'Nav datu'

  return new Date(lastUpdated.value).toLocaleTimeString('lv-LV')
})

const handlePurge = async () => {
  isPurging.value = true
  hasPurgeFailed.value = !(await purge())
  isPurging.value = false
}
</script>

<template>
  <NConfigProvider>
    <NGlobalStyle />
    <NLayout>
      <NLayoutContent content-style="padding: 24px;">
        <NCard title="Reāllaika datu grafiks">
          <template #header-extra>
            <NSpace align="center">
              <NTag :type="isConnected ? 'success' : 'error'" :bordered="false">
                {{ isConnected ? 'Savienots' : 'Nav savienojuma' }}
              </NTag>
              <NPopconfirm
                positive-text="Dzēst"
                negative-text="Atcelt"
                @positive-click="handlePurge"
              >
                <template #trigger>
                  <NButton type="error" size="small" secondary :loading="isPurging">
                    Dzēst datus
                  </NButton>
                </template>
                Visi saglabātie datu punkti tiks neatgriezeniski dzēsti. Turpināt?
              </NPopconfirm>
            </NSpace>
          </template>
          <DataChart :data-points="dataPoints" />
          <template #footer>
            <NSpace justify="space-between" align="center">
              <NText depth="3">
                {{ summaryText }}
                <NText v-show="historicalCount" type="warning">
                  {{ historicalCount }} vēsturiski,
                </NText>
                <NText v-show="dataPoints.length" type="success">
                  {{ generatedCount }} jaunģenerēti
                </NText>
              </NText>
              <NSpace align="center">
                <NText v-show="hasPurgeFailed" type="error">Neizdevās dzēst datus.</NText>
                <NText depth="3">Pēdējoreiz atjaunots: {{ lastUpdatedText }}</NText>
              </NSpace>
            </NSpace>
          </template>
        </NCard>
      </NLayoutContent>
    </NLayout>
  </NConfigProvider>
</template>
