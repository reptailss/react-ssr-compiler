export class CssSideEffectsHelper {
    
    static getCssSideEffectSuffix(): string {
        return '?__os-ssr_sideEffect__'
    }
    
    static getCssSideEffectFilter(): RegExp {
        return new RegExp(
            `\\.css${this.getCssSideEffectSuffix().replace('?', '\\?')}$`,
        )
    }
    
    static getCssBundleEntryModuleId(): string {
        return '__os-ssr_cssBundleEntryModule__'
    }
    
    static getCssBundleEntryModuleIdRegex(): RegExp {
        return new RegExp(`^${this.getCssBundleEntryModuleId()}$`)
    }
}