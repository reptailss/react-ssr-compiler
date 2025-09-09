import { CompilerRootConfig } from "../../config/types";
import { RoutesManifestEntrySsr } from "../../routes/types";
import { Metafile, OutputFile } from 'esbuild';
import { ManifestSsr } from "../../manifest/types";
export declare class ServerCompiler {
    private readonly config;
    private readonly routes;
    private readonly serverCompilerConfigCreator;
    constructor(config: CompilerRootConfig, routes: RoutesManifestEntrySsr);
    compile(manifestValue: ManifestSsr, cssBundleHref: string): Promise<{
        metafile: Metafile | null;
        outputFiles: OutputFile[];
    }>;
}
