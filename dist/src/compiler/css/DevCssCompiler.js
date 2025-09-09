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
exports.DevCssCompiler = void 0;
const esbuild = __importStar(require("esbuild"));
const node_path_1 = __importDefault(require("node:path"));
const CssCompilerConfigCreator_1 = require("./CssCompilerConfigCreator");
class DevCssCompiler {
    constructor(config, setCssBundleHrefCb) {
        this.config = config;
        this.setCssBundleHrefCb = setCssBundleHrefCb;
        this.cssCompilerConfigCreator = null;
        this.context = null;
    }
    async init(routes) {
        this.cssCompilerConfigCreator = new CssCompilerConfigCreator_1.CssCompilerConfigCreator(this.config, routes);
        this.context = await esbuild.context(this.cssCompilerConfigCreator.createEsbuildConfig('dev'));
    }
    async rebuild() {
        if (!this.context) {
            throw new Error('Not found context. Call init method()');
        }
        const { metafile, outputFiles } = await this.context.rebuild();
        this.setCssBundleHrefCb(this.getCssBundleHref(outputFiles || []));
        if (!metafile) {
            throw new Error('Not found metafile');
        }
        return {
            metafile,
            outputFiles: outputFiles || [],
        };
    }
    async dispose() {
        if (!this.context) {
            throw new Error('Not found context. Call init method()');
        }
        await this.context.dispose();
    }
    getCssBundleHref(outputFiles) {
        const bundleOutputFile = outputFiles.find((outputFile) => {
            return node_path_1.default.dirname(outputFile.path) === this.config.assetsBuildDirectory &&
                node_path_1.default.basename(outputFile.path).startsWith('css-bundle') &&
                outputFile.path.endsWith('.css');
        });
        if (!bundleOutputFile) {
            return '';
        }
        return this.config.publicPath +
            node_path_1.default.relative(this.config.assetsBuildDirectory, node_path_1.default.resolve(bundleOutputFile.path));
    }
}
exports.DevCssCompiler = DevCssCompiler;
//# sourceMappingURL=DevCssCompiler.js.map