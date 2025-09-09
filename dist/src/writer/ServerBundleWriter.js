"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerBundleWriter = void 0;
const fs_extra_1 = __importDefault(require("fs-extra"));
const fs_extra_2 = __importDefault(require("fs-extra"));
const node_path_1 = __importDefault(require("node:path"));
class ServerBundleWriter {
    constructor(config) {
        this.config = config;
    }
    async write(outputFiles, metafile) {
        await fs_extra_1.default.ensureDir(node_path_1.default.dirname(this.config.serverMainFileBuildPath));
        if (metafile) {
            fs_extra_2.default.outputFileSync(node_path_1.default.join(node_path_1.default.dirname(this.config.serverMainFileBuildPath), 'metafile.server.json'), JSON.stringify(metafile));
        }
        for (const file of outputFiles) {
            if (['.js', '.cjs', '.mjs'].some((ext) => file.path.endsWith(ext))) {
                let filename = file.path.substring(file.path.lastIndexOf(node_path_1.default.sep) + 1);
                let escapedFilename = filename.replace(/([.[\]])/g, '\\$1');
                let pattern = `(//# sourceMappingURL=)(.*)${escapedFilename}`;
                let contents = Buffer.from(file.contents).toString('utf-8');
                contents = contents.replace(new RegExp(pattern), `$1${filename}`);
                await fs_extra_1.default.writeFile(file.path, contents);
            }
            else if (file.path.endsWith('.map')) {
                if (file.path.endsWith('.css.map')) {
                    break;
                }
                let contents = Buffer.from(file.contents).toString('utf-8');
                contents = contents.replace(/"route:/gm, '"');
                await fs_extra_1.default.writeFile(file.path, contents);
            }
            else {
                const assetPath = node_path_1.default.join(this.config.assetsBuildDirectory, file.path.replace(node_path_1.default.dirname(this.config.serverMainFileBuildPath), ''));
                if (assetPath === node_path_1.default.join(this.config.assetsBuildDirectory, 'index.css')) {
                    break;
                }
                await fs_extra_1.default.ensureDir(node_path_1.default.dirname(assetPath));
                await fs_extra_1.default.writeFile(assetPath, file.contents);
            }
        }
    }
}
exports.ServerBundleWriter = ServerBundleWriter;
//# sourceMappingURL=ServerBundleWriter.js.map