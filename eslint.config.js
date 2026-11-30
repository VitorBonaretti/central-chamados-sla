export default [
  {
    files: ["src/**/*.js", "test/**/*.js"],
    languageOptions: { globals: { console: "readonly", process: "readonly" } },
    rules: {
      "no-unused-vars": "error",
      "no-undef": "error",
      "no-unreachable": "error",
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
];
