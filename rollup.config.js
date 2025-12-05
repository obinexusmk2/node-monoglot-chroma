import typescript from '@rollup/plugin-typescript';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import terser from '@rollup/plugin-terser';
import dts from 'rollup-plugin-dts';
import pkg from '../package.json';

// Banner to add to the top of each generated file
const banner = `/**
 * ${pkg.name} v${pkg.version}
 * ${pkg.description}
 * (c) ${new Date().getFullYear()} ${pkg.author}
 * Released under the ${pkg.license} License
 */`;

export default [
  // CommonJS and ES Module builds
  {
    input: 'src/index.ts',
    output: [
      {
        file: pkg.main,
        format: 'cjs',
        sourcemap: true,
        banner
      },
      {
        file: pkg.module,
        format: 'es',
        sourcemap: true,
        banner
      }
    ],
    plugins: [
      typescript({
        tsconfig: './config/tsconfig.json'
      }),
      resolve(),
      commonjs()
    ],
    external: [...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.peerDependencies || {})]
  },
  
  // UMD build (minified)
  {
    input: 'src/index.ts',
    output: {
      name: 'Chroma',
      file: pkg.browser,
      format: 'umd',
      sourcemap: true,
      banner
    },
    plugins: [
      typescript({
        tsconfig: './config/tsconfig.json'
      }),
      resolve(),
      commonjs(),
      terser({
        format: {
          comments: function(node, comment) {
            return comment.type === 'comment2' && /@preserve|@license|@cc_on/i.test(comment.value);
          }
        }
      })
    ]
  },
  
  // TypeScript declarations
  {
    input: 'dist/dts/index.d.ts',
    output: [{ file: 'dist/index.d.ts', format: 'es' }],
    plugins: [dts()]
  }
];
