<script setup>
import { computed } from 'vue'
import { LineChart } from 'echarts/charts'
import { GridComponent, MarkAreaComponent, TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

use([LineChart, GridComponent, MarkAreaComponent, TooltipComponent, CanvasRenderer])

// Naive UI warning and success colors, the footer legend uses the same ones
const HISTORICAL_COLOR = '#f0a020'
const HISTORICAL_AREA_COLOR = 'rgba(240, 160, 32, 0.12)'
const GENERATED_COLOR = '#18a058'

const props = defineProps({
  dataPoints: {
    type: Array,
    required: true,
  },
})

const toTime = (timestamp) => new Date(timestamp).getTime()

// Preloaded points always come first, so the historical range is the start of the chart
const historicalRange = computed(() => {
  const historical = props.dataPoints.filter(({ historical: isHistorical }) => isHistorical)
  if (!historical.length) return null

  return [toTime(historical[0].timestamp), toTime(historical[historical.length - 1].timestamp)]
})

const option = computed(() => ({
  tooltip: {
    trigger: 'axis',
  },
  grid: {
    left: 48,
    right: 24,
    top: 24,
    bottom: 40,
  },
  xAxis: {
    type: 'time',
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: 100,
  },
  series: [
    {
      name: 'Vērtība',
      type: 'line',
      showSymbol: true,
      symbolSize: 8,
      itemStyle: { color: GENERATED_COLOR },
      lineStyle: { color: GENERATED_COLOR },
      data: props.dataPoints.map(({ timestamp, value, historical }) => ({
        value: [toTime(timestamp), value],
        itemStyle: { color: historical ? HISTORICAL_COLOR : GENERATED_COLOR },
      })),
      markArea: {
        silent: true,
        itemStyle: { color: HISTORICAL_AREA_COLOR },
        data: historicalRange.value
          ? [[{ xAxis: historicalRange.value[0] }, { xAxis: historicalRange.value[1] }]]
          : [],
      },
    },
  ],
}))
</script>

<template>
  <VChart class="chart" :option="option" autoresize />
</template>

<style scoped>
.chart {
  height: 400px;
}
</style>
