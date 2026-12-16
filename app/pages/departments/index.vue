<script setup lang="ts">
import BaseCrudPage from '~/components/base/crud/BaseCrudPage.vue'
import { departmentsConfig } from '~/features/departments'

definePageMeta({
  layout: 'dashboard',
})
</script>

<template>
  <BaseCrudPage :config="departmentsConfig" />
</template>
