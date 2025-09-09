"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoaderHelper = void 0;
const node_path_1 = __importDefault(require("node:path"));
const loaders = {
    '.aac': 'file',
    '.avif': 'file',
    '.css': 'file',
    '.csv': 'file',
    '.eot': 'file',
    '.fbx': 'file',
    '.flac': 'file',
    '.gif': 'file',
    '.glb': 'file',
    '.gltf': 'file',
    '.gql': 'text',
    '.graphql': 'text',
    '.hdr': 'file',
    '.ico': 'file',
    '.jpeg': 'file',
    '.jpg': 'file',
    '.js': 'jsx',
    '.jsx': 'jsx',
    '.json': 'json',
    // We preprocess md and mdx files using @mdx-js/mdx and send through
    // the JSX for esbuild to handle
    '.md': 'jsx',
    '.mdx': 'jsx',
    '.mov': 'file',
    '.mp3': 'file',
    '.mp4': 'file',
    '.node': 'copy',
    '.ogg': 'file',
    '.otf': 'file',
    '.png': 'file',
    '.psd': 'file',
    '.sql': 'text',
    '.svg': 'file',
    '.ts': 'ts',
    '.tsx': 'tsx',
    '.ttf': 'file',
    '.wasm': 'file',
    '.wav': 'file',
    '.webm': 'file',
    '.webmanifest': 'file',
    '.webp': 'file',
    '.woff': 'file',
    '.woff2': 'file',
    '.zip': 'file',
};
class LoaderHelper {
    static getLoaderForFile(file) {
        let ext = node_path_1.default.extname(file);
        if (ext in loaders)
            return loaders[ext];
        throw new Error(`Cannot get loader for file ${file}`);
    }
    static getLoaders() {
        return loaders;
    }
}
exports.LoaderHelper = LoaderHelper;
//# sourceMappingURL=LoaderHelper.js.map