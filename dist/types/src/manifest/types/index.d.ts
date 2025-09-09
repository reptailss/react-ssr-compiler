export type RouteManifestSsr = {
    id: string;
    parentId?: string;
    path?: string;
    index?: boolean;
    caseSensitive?: boolean;
    module: string;
    imports?: string[];
};
export type ManifestSsr = {
    version: string;
    url?: string;
    entry: {
        module: string;
        imports: string[];
    };
    routes: {
        [routeId: string]: RouteManifestSsr;
    };
};
