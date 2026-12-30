<script setup lang="ts">
import InvoicesList from '~/components/invoices/InvoicesList.vue'
import InvoicingActivation from '~/components/invoices/settings/InvoicingActivation.vue'
import InvoiceSettingsPanel from '~/components/invoices/settings/InvoiceSettingsPanel.vue'
import BaseCrudPage from '~/components/base/crud/BaseCrudPage.vue'
import { invoiceClientsConfig } from '~/features/invoices'

definePageMeta({ layout: 'dashboard' })

const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()
const { settings, status } = useInvoiceSettings()

set([{ name: 'Faktury', link: '/invoices' }])
resetHeader()
setHeader('Faktury')

const tab = ref('invoices')
</script>

<template>
  <Card class="h-full">
    <div
      v-if="!settings && status === 'pending'"
      class="flex h-full items-center justify-center text-sm text-muted-foreground"
    >
      Wczytywanie…
    </div>
    <InvoicingActivation v-else-if="settings && !settings.active" :settings="settings" />
    <Tabs v-else-if="settings" v-model="tab" class="h-full min-h-0 gap-0">
      <div class="px-4">
        <TabsList>
          <TabsTrigger value="invoices">Faktury</TabsTrigger>
          <TabsTrigger value="clients">Klienci</TabsTrigger>
          <TabsTrigger value="settings">Ustawienia</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="invoices" class="flex min-h-0 flex-col">
        <InvoicesList />
      </TabsContent>
      <TabsContent value="clients" class="flex min-h-0 flex-col">
        <BaseCrudPage :config="invoiceClientsConfig" embedded />
      </TabsContent>
      <TabsContent value="settings">
        <InvoiceSettingsPanel :settings="settings" />
      </TabsContent>
    </Tabs>
  </Card>
</template>
