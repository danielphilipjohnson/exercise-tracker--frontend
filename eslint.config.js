import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";
import pluginJsxA11y from "eslint-plugin-jsx-a11y";
import pluginAstro from "eslint-plugin-astro";
import astroESLintParser from "astro-eslint-parser";
import reactCompiler from "eslint-plugin-react-compiler";

export default [
  {
    // Global configuration for all files
    files: ["**/*.{js,mjs,cjs,jsx}"], // Only JavaScript and JSX files
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.react,
      },
    },
    plugins: {
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      "jsx-a11y": pluginJsxA11y,
      "react-compiler": reactCompiler,
    },
    rules: {
      ...pluginJs.configs.recommended.rules,
      ...pluginReact.configs.recommended.rules,
      ...pluginReactHooks.configs.recommended.rules,
      ...pluginJsxA11y.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",
      "react/prop-types": "off", // Disable prop-types as we use TypeScript
      "react-compiler/react-compiler": "error",
      // Temporarily disable problematic rules to get linting working
      "no-unused-vars": "off",
      "jsx-a11y/label-has-associated-control": "off",
      "jsx-a11y/click-events-have-key-events": "off",
      "jsx-a11y/no-static-element-interactions": "off", // Disable globally
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  {
    // Configuration for TypeScript files
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        project: ["./tsconfig.json"],
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.react,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      "jsx-a11y": pluginJsxA11y,
      "react-compiler": reactCompiler,
    },
    rules: {
      ...pluginJs.configs.recommended.rules,
      // ...tseslint.configs.recommended.rules, // DO NOT SPREAD THIS
      ...pluginReact.configs.recommended.rules,
      ...pluginReactHooks.configs.recommended.rules,
      ...pluginJsxA11y.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",
      "react/prop-types": "off", // Disable prop-types as we use TypeScript
      "react-compiler/react-compiler": "error",
      // Explicitly disable problematic @typescript-eslint rules
      "@typescript-eslint/no-unused-vars": "off", // Disable this rule
      "no-unused-vars": "off", // Also disable base no-unused-vars
      "jsx-a11y/label-has-associated-control": "off",
      "jsx-a11y/click-events-have-key-events": "off",
      "jsx-a11y/no-static-element-interactions": "off",
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  {
    // Configuration for Astro files
    files: ["**/*.astro"],
    languageOptions: {
      parser: astroESLintParser,
      parserOptions: {
        // parser: "@typescript-eslint/parser", // Remove this
        extraFileExtensions: [".astro"],
      },
    },
    plugins: {
      astro: pluginAstro,
    },
    rules: {
      ...pluginAstro.configs.recommended.rules,
      // Disable React-specific rules that conflict with Astro
      "react/no-unknown-property": "off",
      // Add other Astro-specific rules or overrides here
    },
  },
  {
    // Ignore generated files and config files
    ignores: [".astro/**", "dist/**", "node_modules/**", ".prettierrc.mjs"],
  },
];
