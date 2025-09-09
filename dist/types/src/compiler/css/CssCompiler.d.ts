import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
import type { Metafile, OutputFile } from 'esbuild';
export declare class CssCompiler {
    private readonly config;
    private readonly routes;
    private readonly cssCompilerConfigCreator;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    compile(): Promise<{
        metafile: Metafile | null;
        outputFiles: OutputFile[];
        cssBundleHref: string;
    }>;
    private getCssBundleHref;
}
