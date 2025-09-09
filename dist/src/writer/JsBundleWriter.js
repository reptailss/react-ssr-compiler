"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JsBundleWriter = void 0;
const fs_extra_1 = __importDefault(require("fs-extra"));
const fs_extra_2 = __importDefault(require("fs-extra"));
const node_path_1 = __importDefault(require("node:path"));
class JsBundleWriter {
    constructor(config) {
        this.config = config;
    }
    async write(outputFiles, metafile) {
        await fs_extra_2.default.ensureDir(node_path_1.default.dirname(this.config.assetsBuildDirectory));
        for (let file of outputFiles) {
            await fs_extra_2.default.ensureDir(node_path_1.default.dirname(file.path));
            await fs_extra_2.default.writeFile(file.path, file.contents);
        }
        if (metafile) {
            fs_extra_1.default.outputFileSync(node_path_1.default.join(node_path_1.default.dirname(this.config.serverMainFileBuildPath), 'metafile.js.json'), JSON.stringify(metafile));
        }
    }
}
exports.JsBundleWriter = JsBundleWriter;
//# sourceMappingURL=JsBundleWriter.js.map