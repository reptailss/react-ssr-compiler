import { IPluginCreator } from "./interfaces";
import type * as esbuild from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class CssSideEffectImportsPluginCreator implements IPluginCreator {
    private readonly config;
    private readonly pluginName;
    private readonly namespace;
    private readonly cssSideEffectFilter;
    private readonly extensions;
    private readonly allJsFilesFilter;
    private loaderForExtension;
    private additionalLanguageFeatures;
    private babelPluginsForLoader;
    constructor(config: CompilerRootConfig);
    createPlugin(): esbuild.Plugin;
    private getResult;
    private addSuffixToCssSideEffectImports;
}
