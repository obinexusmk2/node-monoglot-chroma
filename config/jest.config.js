module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["../tests"],
  testMatch: ["**/*.test.ts"],
  collectCoverage: true,
  collectCoverageFrom: ["../src/**/*.ts"],
  coverageDirectory: "../coverage",
  coverageReporters: ["text", "lcov"],
  moduleNameMapper: {
    "^@core/(.*)$": "<rootDir>/../src/core/$1",
    "^@utils/(.*)$": "<rootDir>/../src/utils/$1",
    "^@components/(.*)$": "<rootDir>/../src/components/$1",
    "^@services/(.*)$": "<rootDir>/../src/services/$1",
    "^@constants/(.*)$": "<rootDir>/../src/constants/$1",
    "^@interfaces/(.*)$": "<rootDir>/../src/interfaces/$1"
  }
};
