import {IPluginCreator} from '@plugins/interfaces'
import type * as esbuild from 'esbuild'
import {CompilerRootConfig} from '@config/types'
import {type Compiler, createCompiler, cssFileFilter} from '@vanilla-extract/integration'
import {dirname, resolve} from 'node:path'
import {LoaderHelper} from '@helpers/LoaderHelper'

const staticAssetRegexp = new RegExp(
    `(${Object.keys(LoaderHelper.getLoaders())
        .filter((ext) => ext !== '.css' && LoaderHelper.getLoaders()[ext] === 'file')
        .join('|')})$`,
)


export class VanillaExtractPluginCreator implements IPluginCreator {
    
    private compiler?: Compiler
    private readonly pluginName = 'vanilla-extract-plugin'
    private readonly namespace = `${this.pluginName}-ns`
    private readonly virtualCssFileFilter = /\.vanilla.css$/
    
    
    constructor(
        private readonly config: CompilerRootConfig,
        private readonly outputCss: boolean,
    ) {
    }
    
    public createPlugin(): esbuild.Plugin {
        return {
            name: this.pluginName,
            setup:  (build) => {
                
                const root = this.config.appDirectory
                
                build.onResolve({filter: this.virtualCssFileFilter}, (args) => {
                    return {
                        path: args.path,
                        namespace: this.namespace,
                    }
                })
                
                const preventInfiniteLoop = {}
                build.onResolve(
                    {filter: /\.css(\.(j|t)sx?)?(\?.*)?$/, namespace: 'file'},
                    async (args) => {
                        if (args.pluginData === preventInfiniteLoop) {
                            return null
                        }
                        
                        const result = await build.resolve(args.path, {
                                resolveDir: args.resolveDir,
                                kind: args.kind,
                                pluginData: preventInfiniteLoop,
                            })
                        
                        
                        if (!cssFileFilter.test(result.path)) {
                            return null
                        }
                        
                        return {
                            path: result.path,
                            sideEffects: true,
                        }
                    },
                )
                
                build.onLoad(
                    {filter: this.virtualCssFileFilter, namespace: this.namespace},
                    async ({path}) => {
                        const [relativeFilePath] = path.split('.vanilla.css')
                        const compiler = this.getCompiler(root, 'production')
                        const {css, filePath} = compiler.getCssForFile(relativeFilePath)
                        const resolveDir = dirname(resolve(root, filePath))
                        
                        return {
                            contents: css,
                            loader: 'css',
                            resolveDir,
                        }
                    },
                )
                
                build.onLoad({filter: cssFileFilter}, async ({path: filePath}) => {
                    let compiler = this.getCompiler(root, 'production')
                    let {source} = await compiler.processVanillaFile(
                        filePath,
                        {outputCss: this.outputCss},
                    )
                    
                    return {
                        contents: source,
                        resolveDir: dirname(filePath),
                        loader: 'js',
                    }
                })
            },
        }
    }
    
    private getCompiler(root: string, mode: 'production') {
        if (!this.compiler) {
            this.compiler = createCompiler({
                root,
                identifiers: mode === 'production' ? 'short' : 'debug',
                vitePlugins: [
                    {
                        name: 'os-assets',
                        enforce: 'pre',
                        async resolveId(source) {
                            if (source.startsWith('~')) {
                                return await this.resolve(source.replace('~', ''))
                            }
                            if (source.startsWith('/') && staticAssetRegexp.test(source)) {
                                return {
                                    external: true,
                                    id: '~' + source,
                                }
                            }
                        },
                        transform(code) {
                            return code.replace(/\/@fs\/~\//g, '~/')
                        },
                    },
                ],
            })
            
        }
        
        return this.compiler
    }
    
    
}