/**
 * Babel é usado em conjunto com o Webpack para transpilar
 * o código TypeScript para um formato JavaScript compatível
 * com a engine Goja do k6 (que não suporta 100% das features de ES moderno).
 */
module.exports = {
  presets: [
    [
      "@babel/preset-env",
      {
        targets: {
          // Goja (engine do k6) suporta amplamente ES2017+.
          esmodules: false,
        },
      },
    ],
    "@babel/preset-typescript",
  ],
};
