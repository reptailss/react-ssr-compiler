import type { Plugin } from 'esbuild';
import { IPluginCreator } from "./interfaces";
export declare class ExternalPluginCreator implements IPluginCreator {
    private readonly filter;
    private readonly sideEffects?;
    constructor(filter: RegExp, sideEffects?: boolean | undefined);
    createPlugin(): Plugin;
}
