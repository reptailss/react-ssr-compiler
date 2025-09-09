import {RouteManifestEntrySsr, RoutesManifestEntrySsr} from '@routes/types'
import {CompilerRootConfig} from '@config/types'
import {makeRe} from 'minimatch'
import path from 'node:path'
import fs from 'node:fs'
import fse from 'fs-extra'


type State =
    'NORMAL'
    | 'ESCAPE'
    | 'OPTIONAL'
    | 'OPTIONAL_ESCAPE';


type PrefixLookupNode = {
    [key: string]: PrefixLookupNode;
} & Record<typeof PrefixLookupTrieEndSymbol, boolean>


const PrefixLookupTrieEndSymbol = Symbol('PrefixLookupTrieEndSymbol')


class PrefixLookupTrie {
    private readonly root: PrefixLookupNode = {
        [PrefixLookupTrieEndSymbol]: false,
    }
    
    public add(value: string) {
        if (!value) throw new Error('Cannot add empty string to PrefixLookupTrie')
        
        let node = this.root
        for (let char of value) {
            if (!node[char]) {
                node[char] = {
                    [PrefixLookupTrieEndSymbol]: false,
                }
            }
            node = node[char]
        }
        node[PrefixLookupTrieEndSymbol] = true
    }
    
    public findAndRemove(
        prefix: string,
        filter: (nodeValue: string) => boolean,
    ): string[] {
        let node = this.root
        for (let char of prefix) {
            if (!node[char]) return []
            node = node[char]
        }
        
        return this.findAndRemoveRecursive([], node, prefix, filter)
    }
    
    private findAndRemoveRecursive(
        values: string[],
        node: PrefixLookupNode,
        prefix: string,
        filter: (nodeValue: string) => boolean,
    ): string[] {
        for (let char of Object.keys(node)) {
            this.findAndRemoveRecursive(values, node[char], prefix + char, filter)
        }
        
        if (node[PrefixLookupTrieEndSymbol] && filter(prefix)) {
            node[PrefixLookupTrieEndSymbol] = false
            values.push(prefix)
        }
        
        return values
    }
}

export class RouterBuilder {
    
    private routeModuleExts = ['.js', '.jsx', '.ts', '.tsx', '.md', '.mdx']
    private paramPrefixChar = '$' as const
    private escapeStart = '[' as const
    private escapeEnd = ']' as const
    
    private optionalStart = '(' as const
    private optionalEnd = ')' as const
    
    constructor(public readonly config: CompilerRootConfig) {
    }
    
    public getRoutesManifestFromAppDirectory(): RoutesManifestEntrySsr {
        
        const routes = this.flatRoutes(
            this.config.appDirectory,
            [],
        )
        routes.root = {
            path: '',
            id: 'root',
            file: this.findEntry(this.config.appDirectory, this.config.rootRouteFileName) as string,
        }
        
        return routes
    }
    
    
    private flatRoutes(
        appDirectory: string,
        ignoredFilePatterns: string[] = [],
        prefix = 'routes',
    ): RoutesManifestEntrySsr {
        let ignoredFileRegex = Array.from(new Set(['**/.*', ...ignoredFilePatterns]))
            .map((re) => makeRe(re))
            .filter((re: any): re is RegExp => !!re)
        let routesDir = path.join(appDirectory, prefix)
        
        let rootRoute = this.findConfig(appDirectory, this.config.rootRouteFileName, this.routeModuleExts)
        
        if (!rootRoute) {
            throw new Error(
                `Could not find a document route module in the app directory: ${appDirectory}`,
            )
        }
        
        if (!fs.existsSync(rootRoute)) {
            throw new Error(
                `Could not find the routes directory: ${routesDir}. Did you forget to create it?`,
            )
        }
        
        // Only read the routes directory
        let entries = fs.readdirSync(routesDir, {
            withFileTypes: true,
            encoding: 'utf-8',
        })
        
        let routes: string[] = []
        for (let entry of entries) {
            let filepath = this.normalizeSlashes(path.join(routesDir, entry.name))
            
            let route: string | null = null
            if (entry.isDirectory()) {
                route = this.findRouteModuleForFolder(
                    appDirectory,
                    filepath,
                    ignoredFileRegex,
                )
            } else if (entry.isFile()) {
                route = this.findRouteModuleForFile(appDirectory, filepath, ignoredFileRegex)
            }
            
            if (route) routes.push(route)
        }
        
        return this.flatRoutesUniversal(appDirectory, routes, prefix)
        
    }
    
    private findConfig(
        dir: string,
        basename: string,
        extensions: string[],
    ): string | undefined {
        for (let ext of extensions) {
            let name = basename + ext
            let file = path.join(dir, name)
            if (fse.existsSync(file)) return file
        }
        
        return undefined
    }
    
    private findEntry(dir: string, basename: string): string | undefined {
        for (let ext of this.routeModuleExts) {
            let file = path.resolve(dir, basename + ext)
            if (fse.existsSync(file)) return path.relative(dir, file)
        }
        
        return undefined
    }
    
    private normalizeSlashes(file: string) {
        return file.split(path.win32.sep).join('/')
    }
    
    private flatRoutesUniversal(
        appDirectory: string,
        routes: string[],
        prefix: string = 'routes',
    ): RoutesManifestEntrySsr {
        let urlConflicts = new Map<string, RouteManifestEntrySsr[]>()
        let routeManifest: RoutesManifestEntrySsr = {}
        let prefixLookup = new PrefixLookupTrie()
        let uniqueRoutes = new Map<string, RouteManifestEntrySsr>()
        let routeIdConflicts = new Map<string, string[]>()
        
        let routeIds = new Map<string, string>()
        
        for (let file of routes) {
            let normalizedFile = this.normalizeSlashes(file)
            let routeExt = path.extname(normalizedFile)
            let routeDir = path.dirname(normalizedFile)
            let normalizedApp = this.normalizeSlashes(appDirectory)
            let routeId =
                routeDir === path.posix.join(normalizedApp, prefix)
                    ? path.posix
                        .relative(normalizedApp, normalizedFile)
                        .slice(0, -routeExt.length)
                    : path.posix.relative(normalizedApp, routeDir)
            
            let conflict = routeIds.get(routeId)
            if (conflict) {
                let currentConflicts = routeIdConflicts.get(routeId)
                if (!currentConflicts) {
                    currentConflicts = [path.posix.relative(normalizedApp, conflict)]
                }
                currentConflicts.push(path.posix.relative(normalizedApp, normalizedFile))
                routeIdConflicts.set(routeId, currentConflicts)
                continue
            }
            
            routeIds.set(routeId, normalizedFile)
        }
        
        let sortedRouteIds = Array.from(routeIds).sort(
            ([a], [b]) => b.length - a.length,
        )
        
        for (let [routeId, file] of sortedRouteIds) {
            let index = routeId.endsWith('_index')
            let [segments, raw] = this.getRouteSegments(routeId.slice(prefix.length + 1))
            let pathname = this.createRoutePath(segments, raw, index)
            
            routeManifest[routeId] = {
                file: file.slice(appDirectory.length + 1),
                id: routeId,
                path: pathname,
            }
            if (index) routeManifest[routeId].index = true
            let childRouteIds = prefixLookup.findAndRemove(routeId, (value) => {
                return ['.', '/'].includes(value.slice(routeId.length).charAt(0))
            })
            prefixLookup.add(routeId)
            
            if (childRouteIds.length > 0) {
                for (let childRouteId of childRouteIds) {
                    routeManifest[childRouteId].parentId = routeId
                }
            }
        }
        
        // path creation
        let parentChildrenMap = new Map<string, RouteManifestEntrySsr[]>()
        for (let [routeId] of sortedRouteIds) {
            let config = routeManifest[routeId]
            if (!config.parentId) continue
            let existingChildren = parentChildrenMap.get(config.parentId) || []
            existingChildren.push(config)
            parentChildrenMap.set(config.parentId, existingChildren)
        }
        
        for (let [routeId] of sortedRouteIds) {
            let config = routeManifest[routeId]
            let originalPathname = config.path
            let pathname = config.path
            let parentConfig = config.parentId ? routeManifest[config.parentId] : null
            if (parentConfig?.path && pathname) {
                pathname = pathname
                    .slice(parentConfig.path.length)
                    .replace(/^\//, '')
                    .replace(/\/$/, '')
            }
            
            if (!config.parentId) config.parentId = 'root'
            config.path = pathname || ''
            
            let lastRouteSegment = config.id
                .replace(new RegExp(`^${prefix}/`), '')
                .split('.')
                .pop()
            let isPathlessLayoutRoute =
                lastRouteSegment &&
                lastRouteSegment.startsWith('_') &&
                lastRouteSegment !== '_index'
            if (isPathlessLayoutRoute) {
                continue
            }
            
            let conflictRouteId = originalPathname + (config.index ? '?index' : '')
            let conflict = uniqueRoutes.get(conflictRouteId)
            uniqueRoutes.set(conflictRouteId, config)
            
            if (conflict && (originalPathname || config.index)) {
                let currentConflicts = urlConflicts.get(originalPathname as string)
                if (!currentConflicts) currentConflicts = [conflict]
                currentConflicts.push(config)
                urlConflicts.set(originalPathname as string, currentConflicts)
            }
        }
        
        if (routeIdConflicts.size > 0) {
            for (let [routeId, files] of routeIdConflicts.entries()) {
                console.error(this.getRouteIdConflictErrorMessage(routeId, files))
            }
        }
        
        if (urlConflicts.size > 0) {
            for (let [path, routes] of urlConflicts.entries()) {
                for (let i = 1; i < routes.length; i++) {
                    delete routeManifest[routes[i].id]
                }
                let files = routes.map((r) => r.file)
                console.error(this.getRoutePathConflictErrorMessage(path, files))
            }
        }
        
        return routeManifest
    }
    
    private getRouteIdConflictErrorMessage(
        routeId: string,
        files: string[],
    ) {
        let [taken, ...others] = files
        
        return (
            `⚠️ Route ID Collision: "${routeId}"\n\n` +
            `The following routes all define the same Route ID, only the first one will be used\n\n` +
            `🟢 ${taken}\n` +
            others.map((route) => `⭕️️ ${route}`).join('\n') +
            '\n'
        )
    }
    
    private findRouteModuleForFile(
        appDirectory: string,
        filepath: string,
        ignoredFileRegex: RegExp[],
    ): string | null {
        let relativePath = this.normalizeSlashes(path.relative(appDirectory, filepath))
        let isIgnored = ignoredFileRegex.some((regex) => regex.test(relativePath))
        if (isIgnored) return null
        return filepath
    }
    
    
    private findRouteModuleForFolder(
        appDirectory: string,
        filepath: string,
        ignoredFileRegex: RegExp[],
    ): string | null {
        let relativePath = path.relative(appDirectory, filepath)
        let isIgnored = ignoredFileRegex.some((regex) => regex.test(relativePath))
        if (isIgnored) return null
        
        let routeRouteModule = this.findConfig(filepath, 'route', this.routeModuleExts)
        let routeIndexModule = this.findConfig(filepath, 'index', this.routeModuleExts)
        
        if (routeRouteModule && routeIndexModule) {
            let [segments, raw] = this.getRouteSegments(
                path.relative(appDirectory, filepath),
            )
            let routePath = this.createRoutePath(segments, raw, false)
            console.error(
                this.getRoutePathConflictErrorMessage(routePath || '/', [
                    routeRouteModule,
                    routeIndexModule,
                ]),
            )
        }
        
        return routeRouteModule || routeIndexModule || null
    }
    
    
    private createRoutePath(
        routeSegments: string[],
        rawRouteSegments: string[],
        isIndex?: boolean,
    ) {
        let result: string[] = []
        
        if (isIndex) {
            routeSegments = routeSegments.slice(0, -1)
        }
        
        for (let index = 0; index < routeSegments.length; index++) {
            let segment = routeSegments[index]
            let rawSegment = rawRouteSegments[index]
            
            if (segment.startsWith('_') && rawSegment.startsWith('_')) {
                continue
            }
            
            if (segment.endsWith('_') && rawSegment.endsWith('_')) {
                segment = segment.slice(0, -1)
            }
            
            result.push(segment)
        }
        
        return result.length ? result.join('/') : undefined
    }
    
    private getRoutePathConflictErrorMessage(
        pathname: string,
        routes: string[],
    ) {
        let [taken, ...others] = routes
        
        if (!pathname.startsWith('/')) {
            pathname = '/' + pathname
        }
        
        return (
            `⚠️ Route Path Collision: "${pathname}"\n\n` +
            `The following routes all define the same URL, only the first one will be used\n\n` +
            `🟢 ${taken}\n` +
            others.map((route) => `⭕️️ ${route}`).join('\n') +
            '\n'
        )
    }
    
    private getRouteSegments(routeId: string): [string[], string[]] {
        let routeSegments: string[] = []
        let rawRouteSegments: string[] = []
        let index = 0
        let routeSegment = ''
        let rawRouteSegment = ''
        let state: State = 'NORMAL'
        
        let pushRouteSegment = (segment: string, rawSegment: string) => {
            if (!segment) return
            
            let notSupportedInRR = (segment: string, char: string) => {
                throw new Error(
                    `Route segment "${segment}" for "${routeId}" cannot contain "${char}".\n`
                )
            }
            
            if (rawSegment.includes('*')) {
                return notSupportedInRR(rawSegment, '*')
            }
            
            if (rawSegment.includes(':')) {
                return notSupportedInRR(rawSegment, ':')
            }
            
            if (rawSegment.includes('/')) {
                return notSupportedInRR(segment, '/')
            }
            
            routeSegments.push(segment)
            rawRouteSegments.push(rawSegment)
        }
        
        while (index < routeId.length) {
            let char = routeId[index]
            index++ //advance to next char
            
            switch (state) {
                case 'NORMAL': {
                    if (this.isSegmentSeparator(char)) {
                        pushRouteSegment(routeSegment, rawRouteSegment)
                        routeSegment = ''
                        rawRouteSegment = ''
                        state = 'NORMAL'
                        break
                    }
                    if (char === this.escapeStart) {
                        state = 'ESCAPE'
                        rawRouteSegment += char
                        break
                    }
                    if (char === this.optionalStart) {
                        state = 'OPTIONAL'
                        rawRouteSegment += char
                        break
                    }
                    if (!routeSegment && char == this.paramPrefixChar) {
                        if (index === routeId.length) {
                            routeSegment += '*'
                            rawRouteSegment += char
                        } else {
                            routeSegment += ':'
                            rawRouteSegment += char
                        }
                        break
                    }
                    
                    routeSegment += char
                    rawRouteSegment += char
                    break
                }
                case 'ESCAPE': {
                    if (char === this.escapeEnd) {
                        state = 'NORMAL'
                        rawRouteSegment += char
                        break
                    }
                    
                    routeSegment += char
                    rawRouteSegment += char
                    break
                }
                case 'OPTIONAL': {
                    if (char === this.optionalEnd) {
                        routeSegment += '?'
                        rawRouteSegment += char
                        state = 'NORMAL'
                        break
                    }
                    
                    if (char === this.escapeStart) {
                        state = 'OPTIONAL_ESCAPE'
                        rawRouteSegment += char
                        break
                    }
                    
                    if (!routeSegment && char === this.paramPrefixChar) {
                        if (index === routeId.length) {
                            routeSegment += '*'
                            rawRouteSegment += char
                        } else {
                            routeSegment += ':'
                            rawRouteSegment += char
                        }
                        break
                    }
                    
                    routeSegment += char
                    rawRouteSegment += char
                    break
                }
                case 'OPTIONAL_ESCAPE': {
                    if (char === this.escapeEnd) {
                        state = 'OPTIONAL'
                        rawRouteSegment += char
                        break
                    }
                    
                    routeSegment += char
                    rawRouteSegment += char
                    break
                }
            }
        }
        
        // process remaining segment
        pushRouteSegment(routeSegment, rawRouteSegment)
        return [routeSegments, rawRouteSegments]
    }
    
    private isSegmentSeparator(checkChar: string | undefined) {
        if (!checkChar) return false
        return ['/', '.', path.win32.sep].includes(checkChar)
    }
    
    
}