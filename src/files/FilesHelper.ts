import path from 'node:path'
import fse from 'fs-extra'

export class FilesHelper {
    
    static findFilePathByExts(dir: string, entryExts: string[]) {
        for (let ext of entryExts) {
            let file = path.resolve(dir + ext)
            if (fse.existsSync(file)) return path.relative(dir, file)
        }
    }
    
}