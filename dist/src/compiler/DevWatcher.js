"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevWatcher = void 0;
const chokidar_1 = __importDefault(require("chokidar"));
const path_1 = __importDefault(require("path"));
const DevJsCompiler_1 = require("./js/DevJsCompiler");
const RouterBuilder_1 = require("../routes/RouterBuilder");
const ManifestBuilder_1 = require("../manifest/ManifestBuilder");
const ManifestWriter_1 = require("../writer/ManifestWriter");
const DevServerCompiler_1 = require("./server/DevServerCompiler");
const DevCssCompiler_1 = require("./css/DevCssCompiler");
const HMRServer_1 = require("./HMRServer");
const CssBundleWriter_1 = require("../writer/CssBundleWriter");
const fs_extra_1 = __importDefault(require("fs-extra"));
let cssBundleHref = '';
let manifest = null;
class DevWatcher {
    constructor(config) {
        this.config = config;
        this.targetManifestVersion = '';
        this.targetCssFilePaths = [];
        this.routes = {};
        this.isInitialized = false;
        this.routerBuilder = new RouterBuilder_1.RouterBuilder(this.config);
        this.devCssCompiler = new DevCssCompiler_1.DevCssCompiler(this.config, this.setCssBundleHref);
        this.devJsCompiler = new DevJsCompiler_1.DevJsCompiler(this.config, this.getCssBundleHref);
        this.manifestBuilder = new ManifestBuilder_1.ManifestBuilder(this.config);
        this.manifestWriter = new ManifestWriter_1.ManifestWriter(this.config);
        this.cssBundleWriter = new CssBundleWriter_1.CssBundleWriter(this.config);
        this.devServerCompiler = new DevServerCompiler_1.DevServerCompiler(this.config, this.getManifestValueBundleHrefCb, this.getCssBundleHref);
        this.watcher = chokidar_1.default.watch(path_1.default.resolve(this.config.appDirectory), {
            ignoreInitial: true,
        });
        this.hmrServer = new HMRServer_1.HMRServer(this.config.hmrServerPort);
    }
    async start() {
        await this.cleanupBuildDirs();
        await this.init();
        await this.rebuild();
        this.watcher.on('all', async (event, filePath) => {
            if (event !== 'change' &&
                filePath.includes(this.config.routesDirectory)) {
                console.log('📄 change routes. Start rebuild...');
                await this.init();
            }
            console.log(`📄 ${event}. Start rebuild...`);
            try {
                await this.rebuild();
            }
            catch (error) {
                console.log(error);
            }
        });
    }
    async stop() {
        await this.watcher.close();
    }
    async init() {
        if (this.isInitialized) {
            await this.devCssCompiler.dispose();
            await this.devJsCompiler.dispose();
            await this.devServerCompiler.dispose();
        }
        else {
            this.isInitialized = true;
        }
        this.routes = this.routerBuilder.getRoutesManifestFromAppDirectory();
        await this.devCssCompiler.init(this.routes);
        await this.devJsCompiler.init(this.routes);
        await this.devServerCompiler.init(this.routes);
    }
    async rebuild() {
        await this.cssBundleWriter.deleteFilesByPaths(this.targetCssFilePaths);
        const css = await this.devCssCompiler.rebuild();
        this.targetCssFilePaths = await this.cssBundleWriter.write(css.outputFiles, css.metafile);
        const js = await this.devJsCompiler.rebuild();
        const manifestSsr = await this.manifestBuilder.build(this.routes, js.metafile);
        this.setManifestValueBundleHrefCb(manifestSsr);
        await this.devServerCompiler.rebuild();
        await this.manifestWriter.deleteByVersion(this.targetManifestVersion);
        await this.manifestWriter.write(manifestSsr, 'dev');
        this.targetManifestVersion = manifestSsr.version;
        console.log('✅ Rebuild complete');
        setTimeout(() => {
            this.hmrServer.broadcast({ type: 'reload' });
            console.log('Notified HMR');
        }, 1000);
    }
    getCssBundleHref() {
        return cssBundleHref;
    }
    setCssBundleHref(newCssBundleHref) {
        cssBundleHref = newCssBundleHref;
    }
    getManifestValueBundleHrefCb() {
        return manifest;
    }
    setManifestValueBundleHrefCb(newManifest) {
        manifest = newManifest;
    }
    async cleanupBuildDirs() {
        if (await fs_extra_1.default.pathExists(this.config.serverMainFileBuildPath)) {
            await fs_extra_1.default.remove(this.config.serverMainFileBuildPath);
        }
        if (await fs_extra_1.default.pathExists(this.config.assetsBuildDirectory)) {
            await fs_extra_1.default.remove(this.config.assetsBuildDirectory);
        }
    }
}
exports.DevWatcher = DevWatcher;
//# sourceMappingURL=DevWatcher.js.map