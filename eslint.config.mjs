// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'

export default withNuxt(
  { ignores: ['app/components/ui/**', 'docs/**'] },
  [eslintPluginPrettierRecommended],
  {
    rules: {
      'node/prefer-global/process': 'off',
    },
  },
)
