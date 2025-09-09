import { CompilerRootConfig } from "./types";
import { ReactSsrCompilerConfig } from "./types/config";
export declare class ConfigLoader {
    private readonly configFile;
    loadDirsConfig(): Promise<ReactSsrCompilerConfig>;
    writeRuntimeConfig(config: ReactSsrCompilerConfig): void;
    resolveConfig(config: ReactSsrCompilerConfig, mode: 'dev' | 'production'): CompilerRootConfig;
    private resolveConfigPath;
}
