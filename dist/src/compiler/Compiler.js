"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Compiler = void 0;
const CssBundleWriter_1 = require("../writer/CssBundleWriter");
const JsBundleWriter_1 = require("../writer/JsBundleWriter");
const ServerBundleWriter_1 = require("../writer/ServerBundleWriter");
const ManifestBuilder_1 = require("../manifest/ManifestBuilder");
const ManifestWriter_1 = require("../writer/ManifestWriter");
const fs_extra_1 = __importDefault(require("fs-extra"));
const CssCompiler_1 = require("./css/CssCompiler");
const JsCompiler_1 = require("./js/JsCompiler");
const ServerCompiler_1 = require("./server/ServerCompiler");
class Compiler {
    constructor(config, routes) {
        this.config = config;
        this.routes = routes;
        this.jsCompiler = new JsCompiler_1.JsCompiler(this.config, this.routes);
        this.cssCompiler = new CssCompiler_1.CssCompiler(this.config, this.routes);
        this.serverCompiler = new ServerCompiler_1.ServerCompiler(this.config, this.routes);
        this.cssBundleWriter = new CssBundleWriter_1.CssBundleWriter(this.config);
        this.jsBundleWriter = new JsBundleWriter_1.JsBundleWriter(this.config);
        this.serverBundleWriter = new ServerBundleWriter_1.ServerBundleWriter(this.config);
        this.manifestBuilder = new ManifestBuilder_1.ManifestBuilder(this.config);
        this.manifestWriter = new ManifestWriter_1.ManifestWriter(this.config);
    }
    async compile() {
        await this.cleanupBuildDirs();
        const cssBundleHref = await this.runCss();
        const jsMetafile = await this.runJs(cssBundleHref);
        const manifest = await this.runManifest(jsMetafile);
        await this.runServer(manifest, cssBundleHref);
    }
    async cleanupBuildDirs() {
        if (await fs_extra_1.default.pathExists(this.config.serverMainFileBuildPath)) {
            await fs_extra_1.default.remove(this.config.serverMainFileBuildPath);
        }
        if (await fs_extra_1.default.pathExists(this.config.assetsBuildDirectory)) {
            await fs_extra_1.default.remove(this.config.assetsBuildDirectory);
        }
    }
    async runCss() {
        const { metafile, outputFiles, cssBundleHref, } = await this.cssCompiler.compile();
        await this.cssBundleWriter.write(outputFiles, metafile);
        return cssBundleHref;
    }
    async runJs(cssBundleHref) {
        const { metafile, outputFiles } = await this.jsCompiler.compile(cssBundleHref);
        if (!metafile) {
            throw new Error('Not found manifest');
        }
        await this.jsBundleWriter.write(outputFiles, metafile);
        return metafile;
    }
    async runManifest(jsMetafile) {
        const manifest = await this.manifestBuilder.build(this.routes, jsMetafile);
        await this.manifestWriter.write(manifest);
        return manifest;
    }
    async runServer(manifestValue, cssBundleHref) {
        const { metafile, outputFiles } = await this.serverCompiler.compile(manifestValue, cssBundleHref);
        await this.serverBundleWriter.write(outputFiles, metafile);
    }
}
exports.Compiler = Compiler;
//# sourceMappingURL=Compiler.js.map