import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import { terser } from "rollup-plugin-terser";
import pkg from "../package.json";

// Banner comment for generated files
const banner = `/**
 * ${pkg.name} v${pkg.version}
 * 
 * Copyright ${new Date().getFullYear()} ${pkg.author}
 * Released under the ${pkg.license} License
 */`;

export default [
  // CommonJS build
  {
    input: "src/index.ts",
    output: {
      file: pkg.main,
      format: "cjs",
      sourcemap: true,
      banner
    },
    plugins: [
      typescript({
        tsconfig: "./config/tsconfig.json",
        outputToFilesystem: true,
        compilerOptions: {
          module: "esnext",
          declaration: false
        }
      }),
      resolve(),
      commonjs()
    ],
    external: [...Object.keys(pkg.dependencies || {})]
  },

  // ESM build
  {
    input: "src/index.ts",
    output: {
      file: pkg.module,
      format: "esm",
      sourcemap: true,
      banner
    },
    plugins: [
      typescript({
        tsconfig: "./config/tsconfig.json",
        outputToFilesystem: true,
        compilerOptions: {
          module: "esnext",
          declaration: false
        }
      }),
      resolve(),
      commonjs()
    ],
    external: [...Object.keys(pkg.dependencies || {})]
  },

  // UMD build (minified)
  {
    input: "src/index.ts",
    output: {
      file: "dist/umd/index.min.js",
      format: "umd",
      name: "TsRollupLib",
      sourcemap: true,
      banner
    },
    plugins: [
      typescript({
        tsconfig: "./config/tsconfig.json",
        outputToFilesystem: true,
        compilerOptions: {
          module: "esnext",
          declaration: false
        }
      }),
      resolve(),
      commonjs(),
      terser()
    ]
  },

  // Types build
  {
    input: "src/index.ts",
    output: {
      file: "dist/types/index.d.ts",
      format: "es"
    },
    plugins: [
      typescript({
        tsconfig: "./config/tsconfig.json",
        outputToFilesystem: true,
        compilerOptions: {
          declaration: true,
          declarationDir: "./dist/types",
          emitDeclarationOnly: true
        }
      })
    ]
  }
];
