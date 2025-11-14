// This file is only used in production
// We use this to support the @ import alias in production builds
// since TypeScript paths are only available during development
require("module-alias/register");
const path = require("path");

// Register the aliases for production (dist directory)
require("module-alias").addAliases({
  "@": path.join(__dirname, "dist"),
});
