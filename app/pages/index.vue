<script setup lang="ts">
const { isAuthenticated } = useAuth()

await navigateTo(isAuthenticated.value ? '/dashboard' : '/login', { replace: true })
</script>

<template>
  <div />
</template>
