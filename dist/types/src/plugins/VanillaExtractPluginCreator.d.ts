import { IPluginCreator } from "./interfaces";
import type * as esbuild from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class VanillaExtractPluginCreator implements IPluginCreator {
    private readonly config;
    private readonly outputCss;
    private compiler?;
    private readonly pluginName;
    private readonly namespace;
    private readonly virtualCssFileFilter;
    constructor(config: CompilerRootConfig, outputCss: boolean);
    createPlugin(): esbuild.Plugin;
    private getCompiler;
}
