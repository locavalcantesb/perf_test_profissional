const path = require("path");
const glob = require("glob");

/**
 * Configuração do Webpack para testes k6 em TypeScript.
 *
 * Estratégia:
 * - Cada arquivo `*.test.ts` dentro de `src/products/<produto>/scenarios/`
 *   vira um bundle independente em `dist/`, mantendo a mesma estrutura de pastas.
 * - Isso permite rodar cada cenário de teste isoladamente:
 *   `k6 run dist/products/doctor/scenarios/login.test.js`
 *
 * Para adicionar um novo produto, basta criar `src/products/<novo-produto>/scenarios/*.test.ts`
 * que o webpack o compila automaticamente — sem precisar tocar neste arquivo.
 */
/**
 * No Windows, `glob.sync` retorna caminhos com `\` e sem o prefixo `./`,
 * o que faz o Webpack tratar a entry como nome de módulo (procura em node_modules).
 * Por isso normalizamos para `/` e prefixamos `./` antes de usar como entry/key.
 */
function toPosixRelative(filePath) {
  const posix = filePath.split(path.sep).join("/");
  return posix.startsWith("./") ? posix : `./${posix}`;
}

module.exports = {
  mode: "production",
  // Coleta dinamicamente todos os arquivos *.test.ts como entry points.
  entry: glob.sync("./src/products/**/scenarios/*.test.ts").reduce((acc, file) => {
    const normalized = toPosixRelative(file);
    // Remove o prefixo "./src/" e a extensão para gerar a chave de saída
    // (ex: "products/doctor/scenarios/login.test").
    const entryName = normalized.replace(/^\.\/src\//, "").replace(/\.ts$/, "");
    acc[entryName] = path.resolve(__dirname, normalized);
    return acc;
  }, {}),
  output: {
    path: path.resolve(__dirname, "dist"),
    libraryTarget: "commonjs",
    filename: "[name].js",
    clean: true,
  },
  resolve: {
    extensions: [".ts", ".js"],
    alias: {
      "@lib": path.resolve(__dirname, "src/lib"),
      "@config": path.resolve(__dirname, "src/config"),
      "@products": path.resolve(__dirname, "src/products"),
    },
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: "babel-loader",
      },
    ],
  },
  // Externals: módulos nativos do k6 não devem ser empacotados.
  // O k6 os resolve em runtime através do prefixo "k6/".
  externals: /^(k6|https?:\/\/)(\/.*)?/,
  target: "web",
  stats: {
    colors: true,
  },
};
