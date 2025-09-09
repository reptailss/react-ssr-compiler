"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Watching = void 0;
const ConfigLoader_1 = require("./config/ConfigLoader");
const DevWatcher_1 = require("./compiler/DevWatcher");
class Watching {
    constructor() {
        this.configLoader = new ConfigLoader_1.ConfigLoader();
    }
    async run() {
        const dirsConfig = await this.configLoader.loadDirsConfig();
        this.configLoader.writeRuntimeConfig(dirsConfig);
        await new DevWatcher_1.DevWatcher(this.configLoader.resolveConfig(dirsConfig, 'dev')).start();
    }
}
exports.Watching = Watching;
//# sourceMappingURL=Watching.js.map