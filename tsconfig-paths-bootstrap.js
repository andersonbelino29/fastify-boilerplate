// This file is used to support TypeScript path aliases during development
// It's used by the "dev" script in package.json: "nodemon --exec ts-node -r tsconfig-paths/register src/server.ts"
// The tsconfig-paths package allows us to use path aliases like "@/*" defined in tsconfig.json
const tsConfig = require("./tsconfig.json");
const tsConfigPaths = require("tsconfig-paths");

const baseUrl = "./";
const paths = tsConfig.compilerOptions.paths;

tsConfigPaths.register({
  baseUrl,
  paths,
});
