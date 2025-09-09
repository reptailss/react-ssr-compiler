"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManifestWriter = void 0;
const node_path_1 = __importDefault(require("node:path"));
const fs_1 = require("fs");
const fs_extra_1 = __importDefault(require("fs-extra"));
class ManifestWriter {
    constructor(config) {
        this.config = config;
    }
    async write(manifest, mode) {
        const filename = this.getManifestFilename(manifest.version);
        await this.writeFileSafe(node_path_1.default.join(this.config.assetsBuildDirectory, filename), `window.__osSsrRouteManifest=${JSON.stringify(Object.assign(Object.assign({}, manifest), { hmrServerPort: this.config.hmrServerPort, mode }))};`);
        fs_extra_1.default.writeFileSync(node_path_1.default.join(node_path_1.default.dirname(this.config.serverMainFileBuildPath), 'version.txt'), manifest.version);
    }
    async deleteByVersion(version) {
        const oldFilePath = node_path_1.default.join(this.config.assetsBuildDirectory, this.getManifestFilename(version));
        try {
            if (await fs_extra_1.default.pathExists(oldFilePath)) {
                await fs_1.promises.unlink(oldFilePath);
            }
        }
        catch (error) {
            console.warn(`[ManifestWriter] Failed to delete manifest: ${oldFilePath}`, error);
        }
    }
    getManifestFilename(version) {
        return `manifest-${version.toUpperCase()}.js`;
    }
    async writeFileSafe(file, contents) {
        await fs_1.promises.mkdir(node_path_1.default.dirname(file), { recursive: true });
        await fs_1.promises.writeFile(file, contents);
    }
}
exports.ManifestWriter = ManifestWriter;
//# sourceMappingURL=ManifestWriter.js.map