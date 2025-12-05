#!/usr/bin/env node

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// Ensure the colors work in terminals
const colors = {
  reset: "[0m",
  bright: "[1m",
  green: "[32m",
  yellow: "[33m",
  red: "[31m",
  cyan: "[36m"
};

// Print colorized output
function log(message, color = colors.reset) {
  console.log(color + message + colors.reset);
}

// Execute a command and log its output
function execute(command, errorMessage) {
  try {
    log(`Running: ${command}`, colors.cyan);
    execSync(command, { stdio: "inherit" });
    return true;
  } catch (error) {
    log(errorMessage || `Failed to execute: ${command}`, colors.red);
    log(error.message, colors.red);
    return false;
  }
}

// Main build process
function build() {
  log("Starting build process...", colors.bright);
  
  // Clean dist directory
  log("
1. Cleaning dist directory...", colors.yellow);
  if (!execute("npm run clean", "Failed to clean dist directory")) {
    process.exit(1);
  }
  
  // Lint the code
  log("
2. Linting code...", colors.yellow);
  if (!execute("npm run lint", "Linting failed")) {
    process.exit(1);
  }
  
  // Run tests
  log("
3. Running tests...", colors.yellow);
  if (!execute("npm test", "Tests failed")) {
    process.exit(1);
  }
  
  // Build the project
  log("
4. Building project...", colors.yellow);
  if (!execute("npm run build", "Build failed")) {
    process.exit(1);
  }
  
  // Copy additional files to dist
  log("
5. Copying additional files to dist...", colors.yellow);
  try {
    fs.copyFileSync("./README.md", "./dist/README.md");
    fs.copyFileSync("./LICENSE", "./dist/LICENSE");
    log("Files copied successfully", colors.green);
  } catch (error) {
    log("Failed to copy additional files", colors.red);
    log(error.message, colors.red);
    process.exit(1);
  }
  
  log("
Build completed successfully! 🎉", colors.green);
}

// Execute the build
build();
