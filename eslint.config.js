import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    files: ["switch_script.js"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "script",
      globals: {
        Shelly: "readonly",
        Timer: "readonly",
        print: "readonly",
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
    rules: {
      "no-console": "off",
    },
  },
];
