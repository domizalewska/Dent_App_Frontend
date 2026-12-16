<script setup lang="ts">
import BaseCrudPage from '~/components/base/crud/BaseCrudPage.vue'
import { materialsConfig } from '~/features/materials'

definePageMeta({
  layout: 'dashboard',
})
</script>

<template>
  <BaseCrudPage :config="materialsConfig" />
</template>
