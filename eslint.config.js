import js from "@eslint/js";
import tseslint from "typescript-eslint";
import noDefaultExport from "eslint-plugin-no-default-export";
import react from "eslint-plugin-react";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {
      "no-default-export": noDefaultExport,
      react,
    },
    rules: {
      "no-default-export/no-default-export": "error",
      "react/display-name": "error",
    },
  },
  {
    ignores: ["dist/**", "node_modules/**", "src/shared/shadcn/**"],
  }
);
