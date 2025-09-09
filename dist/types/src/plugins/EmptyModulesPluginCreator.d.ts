import { IPluginCreator } from "./interfaces";
import type { Plugin } from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class EmptyModulesPluginCreator implements IPluginCreator {
    private readonly config;
    private readonly filter;
    private readonly includeNodeModules?;
    constructor(config: CompilerRootConfig, filter: RegExp, includeNodeModules?: boolean | undefined);
    createPlugin(): Plugin;
}
