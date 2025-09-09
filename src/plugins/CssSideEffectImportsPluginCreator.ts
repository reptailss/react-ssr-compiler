import {IPluginCreator} from '@plugins/interfaces'
import type * as esbuild from 'esbuild'
import {CompilerRootConfig} from '@config/types'
import fse from 'fs-extra'
import path from 'node:path'
import {parse, type ParserOptions} from '@babel/parser'
//@ts-ignore
import traverse from '@babel/traverse'
//@ts-ignore
import generate from '@babel/generator'
import {CssSideEffectsHelper} from '@helpers/CssSideEffectsHelper'

type ExtensionsValue = 'js' | 'jsx' | 'ts' | 'tsx' | 'mjs' | 'cjs'
type Loader = 'js' | 'jsx' | 'ts' | 'tsx';
type Extension = `.${ExtensionsValue[number]}`;


export class CssSideEffectImportsPluginCreator implements IPluginCreator {
    
    private readonly pluginName = 'css-side-effects-plugin'
    private readonly namespace = `${this.pluginName}-ns`
    private readonly cssSideEffectFilter = CssSideEffectsHelper.getCssSideEffectFilter()
    private readonly extensions = ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs'] as const
    private readonly allJsFilesFilter = new RegExp(`\\.(${this.extensions.join('|')})$`)
    
    private loaderForExtension: Record<Extension, Loader> = {
        '.js': 'jsx',
        '.jsx': 'jsx',
        '.ts': 'ts',
        '.tsx': 'tsx',
        '.mjs': 'js',
        '.cjs': 'js',
    }
    
    private additionalLanguageFeatures: ParserOptions['plugins'] = ['decorators']
    private babelPluginsForLoader: Record<Loader, ParserOptions['plugins']> = {
        js: ['jsx', ...this.additionalLanguageFeatures as any],
        jsx: ['jsx', ...this.additionalLanguageFeatures as any],
        ts: ['typescript', ...this.additionalLanguageFeatures as any],
        tsx: ['typescript', 'jsx', ...this.additionalLanguageFeatures as any],
    }
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
    }
    
    
    public createPlugin(): esbuild.Plugin {
        return {
            name: this.pluginName,
            setup: (build) => {
                build.onLoad({filter: this.allJsFilesFilter, namespace: 'file'},
                    async (args) => {
                        const res = await this.getResult(args.path)
                        if (!res) {
                            return null
                        }
                        return {
                            contents: res.contents,
                            loader: res.loader,
                        }
                    },
                )
                
                build.onResolve(
                    {filter: this.cssSideEffectFilter, namespace: 'file'},
                    async (args) => {
                        const result = await build.resolve(args.path, {
                            resolveDir: args.resolveDir,
                            kind: args.kind,
                        })
                        
                        if (!result.path.split('?')[0].endsWith('.css')) {
                            return null
                        }
                        
                        return {
                            path: path.relative(this.config.rootDirectory, result.path),
                            namespace: this.namespace,
                        }
                    },
                )
                
                build.onLoad({filter: /\.css$/, namespace: this.namespace}, async (args) => {
                    const absolutePath = path.resolve(this.config.rootDirectory, args.path)
                    
                    return {
                        contents: await fse.readFile(absolutePath, 'utf8'),
                        resolveDir: path.dirname(absolutePath),
                        loader: 'css',
                    }
                })
            },
        }
    }
    
    private async getResult(argPath: string): Promise<{
        contents: string
        loader: Loader
    } | null> {
        
        const code = await fse.readFile(argPath, 'utf8')
        
        if (!code.includes('.css')) {
            return null
        }
        
        const loader = this.loaderForExtension[path.extname(argPath) as Extension]
        const contents = this.addSuffixToCssSideEffectImports(loader, code)
        return {
            contents,
            loader,
        }
    }
    
    
    private addSuffixToCssSideEffectImports(
        loader: Loader,
        code: string,
    ): string {
        const ast = parse(code, {
            sourceType: 'module',
            plugins: this.babelPluginsForLoader[loader],
        })
        
        traverse(ast, {
            ImportDeclaration(path: any) {
                if (
                    path.node.specifiers.length === 0 && // i.e. nothing was imported
                    path.node.source.value.endsWith('.css')
                ) {
                    path.node.source.value += this.cssSideEffectSuffix
                }
            },
            
            CallExpression(path: any) {
                if (
                    path.node.callee.type === 'Identifier' &&
                    path.node.callee.name === 'require' &&
                    (path.parent.type === 'ExpressionStatement' ||
                        ((path.parent.type === 'ConditionalExpression' ||
                                path.parent.type === 'LogicalExpression') &&
                            path.parentPath.parent.type === 'ExpressionStatement'))
                ) {
                    let specifier = path.node.arguments[0]
                    
                    if (
                        specifier &&
                        specifier.type === 'StringLiteral' &&
                        specifier.value.endsWith('.css')
                    ) {
                        specifier.value += this.cssSideEffectSuffix
                    }
                }
            },
        })
        
        return generate(ast, {
            retainLines: true,
            compact: false,
        }).code
    }
}