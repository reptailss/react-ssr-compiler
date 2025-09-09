"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssBundleWriter = void 0;
const path = __importStar(require("node:path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const fs_extra_2 = __importDefault(require("fs-extra"));
const postcss_1 = __importDefault(require("postcss"));
const postcss_discard_duplicates_1 = __importDefault(require("postcss-discard-duplicates"));
class CssBundleWriter {
    constructor(config) {
        this.config = config;
    }
    async write(outputFiles, metafile) {
        var _a;
        const writtenPaths = [];
        if (metafile) {
            const metafilePath = path.join(path.dirname(this.config.serverMainFileBuildPath), 'metafile.css.json');
            fs_extra_2.default.outputFileSync(metafilePath, JSON.stringify(metafile));
            writtenPaths.push(metafilePath);
        }
        const cssBundleFile = outputFiles === null || outputFiles === void 0 ? void 0 : outputFiles.find((outputFile) => this.isBundle(outputFile, '.css'));
        if (!cssBundleFile) {
            return writtenPaths;
        }
        const cssBundlePath = cssBundleFile.path;
        const { css } = await (0, postcss_1.default)([
            (0, postcss_discard_duplicates_1.default)(),
        ]).process(cssBundleFile.text, {
            from: cssBundlePath,
            to: cssBundlePath,
            map: {
                prev: (_a = outputFiles.find((outputFile) => this.isBundle(outputFile, '.css.map'))) === null || _a === void 0 ? void 0 : _a.text,
                inline: false,
                annotation: false,
                sourcesContent: true,
            },
        });
        await fs_extra_1.default.ensureDir(path.dirname(cssBundlePath));
        await fs_extra_1.default.writeFile(cssBundlePath, css);
        writtenPaths.push(cssBundlePath);
        for (const outputFile of outputFiles) {
            if (!/\.(css|js|map)$/.test(outputFile.path)) {
                await fs_extra_1.default.ensureDir(path.dirname(outputFile.path));
                await fs_extra_1.default.writeFile(outputFile.path, outputFile.contents);
                writtenPaths.push(outputFile.path);
            }
        }
        return writtenPaths;
    }
    async deleteFilesByPaths(paths) {
        for (const filePath of paths) {
            try {
                await fs_extra_1.default.remove(filePath);
            }
            catch (error) {
                console.warn(`[CssBundleWriter] Failed to delete: ${filePath}`, error);
            }
        }
    }
    isBundle(outputFile, extension) {
        return (path.dirname(outputFile.path) === this.config.assetsBuildDirectory &&
            path.basename(outputFile.path).startsWith('css-bundle') &&
            outputFile.path.endsWith(extension));
    }
}
exports.CssBundleWriter = CssBundleWriter;
//# sourceMappingURL=CssBundleWriter.js.map