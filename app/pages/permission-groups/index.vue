<script setup lang="ts">
import BaseCrudPage from '~/components/base/crud/BaseCrudPage.vue'
import { permissionGroupsConfig } from '~/features/permission-groups'

definePageMeta({
  layout: 'dashboard',
})
</script>

<template>
  <BaseCrudPage :config="permissionGroupsConfig" />
</template>
