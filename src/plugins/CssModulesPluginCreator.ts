import {IPluginCreator} from '@plugins/interfaces'
import type * as esbuild from 'esbuild'
import type {PluginBuild} from 'esbuild'
import path from 'node:path'
import fse from 'fs-extra'
import postcss, {type Message} from 'postcss'
import postcssModules from 'postcss-modules'
import {CompilerRootConfig} from '@config/types'


type PluginData = {
    resolveDir: string;
    compiledCss: string;
}

export class CssModulesPluginCreator implements IPluginCreator {
    
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly outputCss: boolean,
    ) {
    }
    
    private readonly pluginName = 'css-modules-plugin'
    private readonly namespace = `${this.pluginName}-ns`
    private readonly cssModulesFilter = /\.module\.css$/
    private readonly compiledCssQuery = '?css-modules-plugin-compiled-css'
    private readonly compiledCssFilter = /\?css-modules-plugin-compiled-css$/
    
    
    public createPlugin(): esbuild.Plugin {
        
        return {
            name: this.pluginName,
            setup:  (build) => {
                build.onResolve(
                    {filter: this.cssModulesFilter, namespace: 'file'},
                    async (args) => {
                        const result = await build.resolve(args.path, {
                                resolveDir: args.resolveDir,
                                kind: args.kind,
                            })
                        
                        return {
                            path: result.path,
                        }
                    },
                )
                
                build.onLoad({filter: this.cssModulesFilter}, async (args) => {
                    const {path: absolutePath} = args
                    const resolveDir = path.dirname(absolutePath)
                    
                    const {
                        compiledJsWithCssImport,
                        compiledJsWithoutCssImport,
                        compiledCss,
                    } = await this.getCompiledResult(build, absolutePath)
                    
                    const pluginData: PluginData = {
                        resolveDir,
                        compiledCss,
                    }
                    
                    return {
                        contents: this.outputCss
                            ? compiledJsWithCssImport
                            : compiledJsWithoutCssImport,
                        loader: 'js' as const,
                        pluginData,
                    }
                })
                
                build.onResolve({filter: this.compiledCssFilter}, async (args) => {
                    let pluginData: PluginData = args.pluginData
                    let absolutePath = path.resolve(args.resolveDir, args.path)
                    
                    return {
                        namespace: this.namespace,
                        path: path.relative(this.config.rootDirectory, absolutePath),
                        pluginData,
                    }
                })
                
                build.onLoad({filter: this.compiledCssFilter, namespace: this.namespace}, async (args) => {
                    let pluginData: PluginData = args.pluginData
                    let {resolveDir, compiledCss} = pluginData
                    
                    return {
                        resolveDir,
                        contents: compiledCss,
                        loader: 'css' as const,
                    }
                })
            },
        }
    }
    
    private async getCompiledResult(build: PluginBuild, absolutePath: string) {
        let fileContents = await fse.readFile(absolutePath, 'utf8')
        let exports: Record<string, string> = {}
        
        let fileDependencies = new Set<string>([absolutePath])
        let globDependencies = new Set<string>()
        
        
        const {css: compiledCss, messages} = await postcss([
            postcssModules({
                generateScopedName: '[hash:base64:5]',
                getJSON: function(_, json) {
                    exports = json
                },
                async resolve(id, importer) {
                    let resolvedPath = (
                        await build.resolve(id, {
                            resolveDir: path.dirname(importer),
                            kind: 'require-resolve',
                        })
                    ).path
                    fileDependencies.add(resolvedPath)
                    return resolvedPath
                },
            }),
        ]).process(fileContents, {
            from: absolutePath,
            to: absolutePath,
        })
        this.populateDependenciesFromMessages({
            messages,
            fileDependencies,
            globDependencies,
        })
        
        const compiledJsWithoutCssImport = `export default ${JSON.stringify(
            exports,
        )};`
        
        const compiledJsWithCssImport = [
            `import "./${path.basename(absolutePath)}${this.compiledCssQuery}";`,
            compiledJsWithoutCssImport,
        ].join('\n')
        
        return {
            compiledJsWithCssImport,
            compiledJsWithoutCssImport,
            compiledCss,
            
        }
    }
    
    private populateDependenciesFromMessages({
                                                 messages,
                                                 fileDependencies,
                                                 globDependencies,
                                             }: {
        messages: Array<Message>;
        fileDependencies: Set<string>;
        globDependencies: Set<string>;
    }): void {
        for (let message of messages) {
            if (message.type === 'dependency' && typeof message.file === 'string') {
                fileDependencies.add(message.file)
                continue
            }
            
            if (
                message.type === 'dir-dependency' &&
                typeof message.dir === 'string' &&
                typeof message.glob === 'string'
            ) {
                globDependencies.add(path.join(message.dir, message.glob))
            }
        }
    }
}