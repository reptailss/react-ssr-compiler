import { IPluginCreator } from "./interfaces";
import type { Plugin } from 'esbuild';
export declare class BrowserNodeBuiltinsPolyfillPluginCreator implements IPluginCreator {
    createPlugin(): Plugin;
}
