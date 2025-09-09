import path from 'node:path'
import type * as esbuild from 'esbuild'
import {Metafile} from 'esbuild'
import {CompilerRootConfig} from '@config/types'
import {RoutesManifestEntrySsr} from '@routes/types'
import {type BinaryLike, createHash} from 'node:crypto'
import {ManifestSsr} from '@manifest/types'

export class ManifestBuilder {
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
        
    }
    
    public async build(routesManifestEntrySsr: RoutesManifestEntrySsr, metafile: Metafile): Promise<ManifestSsr> {
        let routesByFile: Map<string, RoutesManifestEntrySsr[]> = Object.keys(routesManifestEntrySsr).reduce(
            (map, key) => {
                let route = routesManifestEntrySsr[key]
                map.set(
                    route.file,
                    map.has(route.file) ? [...map.get(route.file), route] : [route],
                )
                return map
            },
            new Map(),
        )
        
        let entry: ManifestSsr['entry'] | undefined
        let routes: ManifestSsr['routes'] = {}
        
        for (const key of Object.keys(metafile.outputs).sort()) {
            const output = metafile.outputs[key]
            if (!output.entryPoint) {
                continue
            }
            
            if (path.resolve(output.entryPoint) === this.config.entryClientFilePath) {
                entry = {
                    module: this.resolveUrl(key),
                    imports: this.resolveImports(output.imports),
                }
            } else if (output.entryPoint.startsWith('browser-route-module:')) {
                let entryPointFile = output.entryPoint.replace(/(^browser-route-module:|\?browser$)/g, '')
                
                const groupedRoute = routesByFile.get(entryPointFile) || []
                for (const route of groupedRoute) {
                    routes[route.id as any] = {
                        id: route.id as unknown as string,
                        parentId: route.parentId as unknown as string,
                        path: route.path as unknown as string,
                        index: route.index as unknown as boolean,
                        caseSensitive: route.caseSensitive as unknown as boolean,
                        module: this.resolveUrl(key),
                        imports: this.resolveImports(output.imports),
                    }
                }
            }
        }
        
        this.optimizeRoutes(routes, entry?.imports || [])
        
        const version = this.getHash(JSON.stringify({
            entry,
            routes,
        })).slice(0, 8)
        
        const filename = `manifest-${version.toUpperCase()}.js`
        return {
            version,
            entry: entry as ManifestSsr['entry'],
            routes,
            url: this.config.publicPath + filename,
        }
    }
    
    private resolveUrl(outputPath: string): string {
        return this.createUrl(
            this.config.publicPath,
            path.relative(this.config.assetsBuildDirectory, path.resolve(outputPath)),
        )
    }
    
    private resolveImports(
        imports: esbuild.Metafile['outputs'][string]['imports'],
    ): string[] {
        return imports
            .filter((im) => im.kind === 'import-statement')
            .map((im) => this.resolveUrl(im.path))
    }
    
    private createUrl(publicPath: string, file: string): string {
        return publicPath + file.split(path.win32.sep).join('/')
    }
    
    private getHash(source: BinaryLike): string {
        return createHash('sha256').update(source).digest('hex')
    }
    
    private optimizeRoutes(
        routes: ManifestSsr['routes'],
        entryImports: string[],
    ): void {
        for (let key in routes) {
            this.optimizeRouteImports(key, routes, entryImports)
        }
    }
    
    private optimizeRouteImports(
        routeId: string,
        routes: ManifestSsr['routes'],
        parentImports: string[],
    ): string[] {
        const route = routes[routeId]
        
        if (route.parentId) {
            parentImports = parentImports.concat(
                this.optimizeRouteImports(route.parentId, routes, parentImports),
            )
        }
        
        let routeImports = (route.imports || []).filter(
            (url) => !parentImports.includes(url),
        )
        
        route.imports = routeImports.length > 0 ? routeImports : undefined
        
        return routeImports
    }
    
}