import { IPluginCreator } from "./interfaces";
import { Plugin } from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class ServerBareModulesPluginCreator implements IPluginCreator {
    private readonly config;
    private readonly cssSideEffectFilter;
    constructor(config: CompilerRootConfig);
    createPlugin(): Plugin;
    private isBareModuleId;
    private isCssSideEffectImportPath;
    private resolvePath;
}
