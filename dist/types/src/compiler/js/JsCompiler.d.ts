import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
import type { Metafile, OutputFile } from 'esbuild';
export declare class JsCompiler {
    private readonly config;
    private readonly routes;
    private readonly jsCompilerConfigCreator;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    compile(cssBundleHref: string): Promise<{
        metafile: Metafile | null;
        outputFiles: OutputFile[];
    }>;
}
