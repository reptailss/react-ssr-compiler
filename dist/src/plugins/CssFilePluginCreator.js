"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CssFilePluginCreator = void 0;
const esbuild_1 = __importDefault(require("esbuild"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const node_path_1 = __importDefault(require("node:path"));
const AbsoluteCssUrlsPluginCreator_1 = require("./AbsoluteCssUrlsPluginCreator");
class CssFilePluginCreator {
    constructor(config) {
        this.config = config;
        this.isExtendedLengthPath = /^\\\\\?\\/;
    }
    createPlugin() {
        return {
            name: 'css-file',
            setup: (build) => {
                build.onLoad({ filter: /\.css$/ }, async (args) => {
                    const { contents, warnings, outputFilesWithoutEntry, } = await this.getResult(args.path, build.initialOptions);
                    await Promise.all(outputFilesWithoutEntry.map(({ path: filepath, contents }) => fs_extra_1.default.outputFile(filepath, contents)));
                    return {
                        contents,
                        loader: 'file',
                        warnings,
                    };
                });
            },
        };
    }
    async getResult(argPath, initialOptions) {
        const { absWorkingDir, assetNames, chunkNames, conditions, define, external, sourceRoot, treeShaking, tsconfig, format, loader, mainFields, nodePaths, platform, publicPath, target, } = initialOptions;
        const { metafile, outputFiles, warnings, errors, } = await esbuild_1.default.build({
            absWorkingDir,
            assetNames,
            chunkNames,
            conditions,
            define,
            external,
            format,
            mainFields,
            nodePaths,
            platform,
            publicPath,
            sourceRoot,
            target,
            treeShaking,
            tsconfig,
            minify: true,
            bundle: true,
            minifySyntax: true,
            metafile: true,
            write: false,
            sourcemap: false,
            splitting: false,
            outdir: this.config.assetsBuildDirectory,
            entryNames: assetNames,
            entryPoints: [argPath],
            loader: Object.assign(Object.assign({}, loader), { '.css': 'css' }),
            plugins: [
                new AbsoluteCssUrlsPluginCreator_1.AbsoluteCssUrlsPluginCreator().createPlugin(),
            ],
        });
        if (errors && errors.length) {
            throw { errors };
        }
        const { outputs } = metafile;
        const entry = Object.keys(outputs).find((out) => outputs[out].entryPoint);
        const normalizedEntry = node_path_1.default.resolve(this.config.rootDirectory, this.normalizePathSlashes(entry));
        const entryFile = outputFiles.find((file) => {
            return node_path_1.default.resolve(this.config.rootDirectory, this.normalizePathSlashes(file.path)) === normalizedEntry;
        });
        const outputFilesWithoutEntry = outputFiles.filter((file) => file !== entryFile);
        return {
            contents: entryFile === null || entryFile === void 0 ? void 0 : entryFile.contents,
            warnings,
            outputFilesWithoutEntry,
        };
    }
    normalizePathSlashes(p) {
        return this.isExtendedLengthPath.test(p) ? p : p.replace(/\\/g, '/');
    }
}
exports.CssFilePluginCreator = CssFilePluginCreator;
//# sourceMappingURL=CssFilePluginCreator.js.map