const config = {
  "*.{ts,tsx,mts,mjs,js}": ["eslint --fix --max-warnings 0", "prettier --write"],
  "*.{json,css,md,yml,yaml}": ["prettier --write"],
}

export default config
