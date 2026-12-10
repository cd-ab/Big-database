# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://vite.dev/vitejs/plugin-react) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://vite.dev/vitejs/plugin-react-swc) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performance. To add it, see [this documentation](https://vite.dev/usage/advanced-features/react-compiler).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended to also type-aware rules
      // Alternate to remove it completely
      tseslint.configs.recommendedTypeChecked,
      // Instead, use this for React or Vite project setup...

      // tseslint.configs.strictTypeChecked,
      // Or use this for React or Vite project setup...

      // tseslint.configs.stylisticTypeChecked,

      // For React-specific lint rules:
      // For example: reactX.configs.recommendedTypeChecked
      // And add it to the app with { plugin: 'react-x/recommendedTypeChecked' }

      // Alternatively, use this for React or Vite project setup...
      // You can add it to the app with { plugin: 'react-x/recommended-x' }
      tseslint.configs.recommendedTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Add other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable tsx rules for React-dom
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])
```
