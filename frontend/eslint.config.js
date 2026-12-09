import angular from "angular-eslint";
import { defineConfig } from "eslint/config";
import e2e from "./eslint.e2e.js";
import pack from "./eslint.pack.js";

export default defineConfig(
  pack,
  {
    files: ["**/*.ts"],
    plugins: { "@angular-eslint": angular.tsPlugin },
    processor: angular.processInlineTemplates,
    rules: {
      // Ensures that computed() returns a value. Omitting the value is likely a mistake.
      "@angular-eslint/computed-must-return": "error",
      // Ensures that lifecycle methods are used in a correct context.
      "@angular-eslint/contextual-lifecycle": "error",
      // Angular Lifecycle methods should not be async. Angular does not wait for async lifecycle but the code incorrectly suggests it does.
      "@angular-eslint/no-async-lifecycle-method": "error",
      // Ensures that `takeUntilDestroyed()` is called with an explicit `DestroyRef` when used outside of an injection context.
      "@angular-eslint/no-implicit-take-until-destroyed": "error",
      // Warns user about unintentionally doing logic on the signal, rather than the signal's value.
      "@angular-eslint/no-uncalled-signals": "error",
      // Ensures that reactive contexts such as computed(), linkedSignal() and effect() read at least one reactive value (a signal). A reactive context with no reactive dependencies never re-runs, which is almost always a mistake.
      "@angular-eslint/reactive-context-must-read-signal": "error",
    },
  },
  {
    files: ["**/*.html"],
    plugins: { "@angular-eslint/template": angular.templatePlugin },
    languageOptions: { parser: angular.templateParser },
    rules: {
      // Ensures that the two-way data binding syntax is correct.
      "@angular-eslint/template/banana-in-box": "error",
      // Requires `===` and `!==` in place of `==` and `!=`.
      "@angular-eslint/template/eqeqeq": "error",
      // The use of "$any" nullifies the compile-time benefits of Angular's type system.
      "@angular-eslint/template/no-any": "error",
      // Ensures that there are no duplicate input properties or output event listeners.
      "@angular-eslint/template/no-duplicate-attributes": "error",
      // Ensures that async pipe results, as well as values used with the async pipe, are not negated.
      "@angular-eslint/template/no-negated-async": "error",
      // Disallows the non-null assertion operator (!) in templates.
      "@angular-eslint/template/no-non-null-assertion": "error",
    },
  },
  e2e,
);
