import nextJest from "next/jest.js"

const createJestConfig = nextJest({ dir: "./" })

/** @type {import("jest").Config} */
const config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^~/env$": "<rootDir>/env.ts",
  },
  testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
  testPathIgnorePatterns: ["<rootDir>/e2e/", "\\.integration\\.test\\."],
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/types/**", "!src/app/**/layout.tsx"],
  coverageThreshold: {
    // Thresholds on the modules the results depend on, not the whole app
    "./src/utils/strategy.ts": { lines: 90, branches: 80 },
  },
  reporters:
    process.env.JEST_JUNIT === "1" ? ["default", ["jest-junit", { outputDirectory: "test-results" }]] : ["default"],
}

export default createJestConfig(config)
