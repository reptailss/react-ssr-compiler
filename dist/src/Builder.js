"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Builder = void 0;
const ConfigLoader_1 = require("./config/ConfigLoader");
const Compiler_1 = require("./compiler/Compiler");
const RouterBuilder_1 = require("./routes/RouterBuilder");
class Builder {
    constructor() {
        this.configLoader = new ConfigLoader_1.ConfigLoader();
    }
    async run() {
        const dirsConfig = await this.configLoader.loadDirsConfig();
        this.configLoader.writeRuntimeConfig(dirsConfig);
        const config = this.configLoader.resolveConfig(dirsConfig, 'production');
        await new Compiler_1.Compiler(config, new RouterBuilder_1.RouterBuilder(config).getRoutesManifestFromAppDirectory()).compile();
    }
}
exports.Builder = Builder;
//# sourceMappingURL=Builder.js.map