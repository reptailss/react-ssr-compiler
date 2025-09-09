import type * as esbuild from 'esbuild';
export declare class LoaderHelper {
    static getLoaderForFile(file: string): esbuild.Loader;
    static getLoaders(): {
        [ext: string]: esbuild.Loader;
    };
}
