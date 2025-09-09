import { IPluginCreator } from "./interfaces";
import { Plugin } from 'esbuild';
import { CompilerRootConfig } from "../config/types";
export declare class AliasPluginCreator implements IPluginCreator {
    private readonly config;
    constructor(config: CompilerRootConfig);
    createPlugin(): Plugin;
}
