import {IPluginCreator} from '@plugins/interfaces'

import esbuild, {BuildOptions} from 'esbuild'

import fse from 'fs-extra'
import path from 'node:path'
import {CompilerRootConfig} from '@config/types'
import {AbsoluteCssUrlsPluginCreator} from '@plugins/AbsoluteCssUrlsPluginCreator'

export class CssFilePluginCreator implements IPluginCreator {
    private readonly isExtendedLengthPath = /^\\\\\?\\/
    
    
    constructor(
        private readonly config: CompilerRootConfig,
    ) {
    }
    
    public createPlugin(): esbuild.Plugin {
        return {
            name: 'css-file',
            setup: (build) => {
                build.onLoad({filter: /\.css$/}, async (args) => {
                    const {
                        contents,
                        warnings,
                        outputFilesWithoutEntry,
                    } = await this.getResult(args.path, build.initialOptions)
                    
                    await Promise.all(
                        outputFilesWithoutEntry.map(({path: filepath, contents}) =>
                            fse.outputFile(filepath, contents),
                        ),
                    )
                    return {
                        contents,
                        loader: 'file',
                        warnings,
                    }
                })
            },
        }
    }
    
    private async getResult(argPath: string, initialOptions: BuildOptions) {
        
        const {
            absWorkingDir,
            assetNames,
            chunkNames,
            conditions,
            define,
            external,
            sourceRoot,
            treeShaking,
            tsconfig,
            format,
            loader,
            mainFields,
            nodePaths,
            platform,
            publicPath,
            target,
        } = initialOptions
        
        
        const {
            metafile,
            outputFiles,
            warnings,
            errors,
        } = await esbuild.build(
            {
                absWorkingDir,
                assetNames,
                chunkNames,
                conditions,
                define,
                external,
                format,
                mainFields,
                nodePaths,
                platform,
                publicPath,
                sourceRoot,
                target,
                treeShaking,
                tsconfig,
                minify: true,
                bundle: true,
                minifySyntax: true,
                metafile: true,
                write: false,
                sourcemap: false,
                splitting: false,
                outdir: this.config.assetsBuildDirectory,
                entryNames: assetNames,
                entryPoints: [argPath],
                loader: {
                    ...loader,
                    '.css': 'css',
                },
                plugins: [
                    new AbsoluteCssUrlsPluginCreator().createPlugin(),
                ],
            },
        )
        
        if (errors && errors.length) {
            throw {errors}
        }
        const {outputs} = metafile
        const entry = Object.keys(outputs).find(
            (out) => outputs[out].entryPoint,
        )
        
        const normalizedEntry = path.resolve(
            this.config.rootDirectory,
            this.normalizePathSlashes(entry as string),
        )
        
        const entryFile = outputFiles.find((file) => {
            return path.resolve(this.config.rootDirectory, this.normalizePathSlashes(file.path)) === normalizedEntry
            
        })
        
        const outputFilesWithoutEntry = outputFiles.filter(
            (file) => file !== entryFile,
        )
        
        
        return {
            contents: entryFile?.contents,
            warnings,
            outputFilesWithoutEntry,
        }
    }
    
    private normalizePathSlashes(p: string) {
        return this.isExtendedLengthPath.test(p) ? p : p.replace(/\\/g, '/')
    }
}