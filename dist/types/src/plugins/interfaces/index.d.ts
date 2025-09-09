import type * as esbuild from 'esbuild';
export interface IPluginCreator {
    createPlugin(): esbuild.Plugin;
}
