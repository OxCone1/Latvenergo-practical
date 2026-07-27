<script setup>
import { computed } from 'vue'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

use([LineChart, GridComponent, TooltipComponent, CanvasRenderer])

const props = defineProps({
  dataPoints: {
    type: Array,
    required: true,
  },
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
      data: props.dataPoints.map(({ timestamp, value }) => [new Date(timestamp).getTime(), value]),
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
