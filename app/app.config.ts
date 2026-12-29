export default defineAppConfig({
  app: {
    name: 'Dent App',
    description: 'Frontend aplikacji dentystycznej',
  },

  layout: {
    default: 'default',
  },

  features: {
    darkMode: true,
    appointments: true,
    patients: true,
  },

  api: {
    timeout: 5000,
  },
})
