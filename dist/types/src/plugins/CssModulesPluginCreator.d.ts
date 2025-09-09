import { IPluginCreator } from "./interfaces";
import type * as esbuild from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class CssModulesPluginCreator implements IPluginCreator {
    private readonly config;
    private readonly outputCss;
    constructor(config: CompilerRootConfig, outputCss: boolean);
    private readonly pluginName;
    private readonly namespace;
    private readonly cssModulesFilter;
    private readonly compiledCssQuery;
    private readonly compiledCssFilter;
    createPlugin(): esbuild.Plugin;
    private getCompiledResult;
    private populateDependenciesFromMessages;
}
