import js from '@eslint/js'
import tseslint from 'typescript-eslint'
export default tseslint.config({ignores:['dist','node_modules','.npm-cache','test-results','exports','.prerender-*']}, js.configs.recommended, {files:['scripts/*.mjs'],languageOptions:{globals:{process:'readonly',console:'readonly',URL:'readonly'}}}, tseslint.configs.recommended)
