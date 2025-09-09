import { Metafile } from 'esbuild';
import { CompilerRootConfig } from "../config/types";
import { RoutesManifestEntrySsr } from "../routes/types";
import { ManifestSsr } from "./types";
export declare class ManifestBuilder {
    private readonly config;
    constructor(config: CompilerRootConfig);
    build(routesManifestEntrySsr: RoutesManifestEntrySsr, metafile: Metafile): Promise<ManifestSsr>;
    private resolveUrl;
    private resolveImports;
    private createUrl;
    private getHash;
    private optimizeRoutes;
    private optimizeRouteImports;
}
