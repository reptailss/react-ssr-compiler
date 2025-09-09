import * as path from 'node:path'
import fse from 'fs-extra'
import fs from 'fs-extra'
import type * as esbuild from 'esbuild'
import type {Metafile} from 'esbuild'
import postcss from 'postcss'
import postcssDiscardDuplicates from 'postcss-discard-duplicates'
import {CompilerRootConfig} from '@config/types'
export class CssBundleWriter {
    constructor(
        private readonly config: CompilerRootConfig,
    ) {}
    
    public async write(
        outputFiles: esbuild.OutputFile[],
        metafile: Metafile | null,
    ): Promise<string[]> {
        const writtenPaths: string[] = [];
        
        if (metafile) {
            const metafilePath = path.join(path.dirname(this.config.serverMainFileBuildPath), 'metafile.css.json');
            fs.outputFileSync(metafilePath, JSON.stringify(metafile));
            writtenPaths.push(metafilePath);
        }
        
        const cssBundleFile = outputFiles?.find((outputFile) =>
            this.isBundle(outputFile, '.css'),
        );
        if (!cssBundleFile) {
            return writtenPaths
        }
        
        const cssBundlePath = cssBundleFile.path;
        
        const { css } = await postcss([
            postcssDiscardDuplicates(),
        ]).process(cssBundleFile.text, {
            from: cssBundlePath,
            to: cssBundlePath,
            map: {
                prev: outputFiles.find((outputFile) => this.isBundle(outputFile, '.css.map'))?.text,
                inline: false,
                annotation: false,
                sourcesContent: true,
            },
        });
        
        await fse.ensureDir(path.dirname(cssBundlePath));
        await fse.writeFile(cssBundlePath, css);
        writtenPaths.push(cssBundlePath);
        
        for (const outputFile of outputFiles) {
            if (!/\.(css|js|map)$/.test(outputFile.path)) {
                await fse.ensureDir(path.dirname(outputFile.path));
                await fse.writeFile(outputFile.path, outputFile.contents);
                writtenPaths.push(outputFile.path);
            }
        }
        
        return writtenPaths
    }
    
    public async deleteFilesByPaths(paths: string[]): Promise<void> {
        for (const filePath of paths) {
            try {
                await fse.remove(filePath);
            } catch (error) {
                console.warn(`[CssBundleWriter] Failed to delete: ${filePath}`, error);
            }
        }
    }
    
    private isBundle(
        outputFile: esbuild.OutputFile,
        extension: '.css' | '.css.map',
    ): boolean {
        return (
            path.dirname(outputFile.path) === this.config.assetsBuildDirectory &&
            path.basename(outputFile.path).startsWith('css-bundle') &&
            outputFile.path.endsWith(extension)
        );
    }
}