import type { Config } from "prettier"

const config: Config = {
  semi: false,
  printWidth: 120,
  trailingComma: "es5",
  plugins: ["prettier-plugin-tailwindcss"],
  tailwindStylesheet: "./src/app/globals.css",
}

export default config
