type VirtualModule = {
    id: string;
    filter: RegExp;
};
export declare class VirtualModules {
    static getServerBuild(): VirtualModule;
    static getAssetsManifest(): VirtualModule;
    static getCssBundle(): VirtualModule;
    static getRoot(): VirtualModule;
    static getReactClient(): VirtualModule;
    static getNode(): VirtualModule;
}
export {};
