<script setup lang="ts">
import BaseCrudPage from '~/components/base/crud/BaseCrudPage.vue'
import { companiesConfig } from '~/features/companies'

definePageMeta({
  layout: 'dashboard',
})
</script>

<template>
  <BaseCrudPage :config="companiesConfig" />
</template>
