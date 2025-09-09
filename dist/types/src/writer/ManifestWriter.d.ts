import { CompilerRootConfig } from "../config/types";
import { ManifestSsr } from "../manifest/types";
export declare class ManifestWriter {
    private readonly config;
    constructor(config: CompilerRootConfig);
    write(manifest: ManifestSsr, mode?: 'production' | 'dev'): Promise<void>;
    deleteByVersion(version: string): Promise<void>;
    private getManifestFilename;
    private writeFileSafe;
}
