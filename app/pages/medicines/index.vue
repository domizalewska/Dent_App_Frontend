<script setup lang="ts">
import BaseCrudPage from '~/components/base/crud/BaseCrudPage.vue'
import { medicinesConfig } from '~/features/medicines'

definePageMeta({
  layout: 'dashboard',
})
</script>

<template>
  <BaseCrudPage :config="medicinesConfig" />
</template>
