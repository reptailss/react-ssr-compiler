export class RegexHelper{
    static getServerRegex():RegExp{
        return /\.server(\.[jt]sx?)?$/
    }
    
    static getHttpRegex():RegExp{
        return /^https?:\/\//
    }
    
    static getBrowserRegex():RegExp{
        return /\?browser$/
    }
    
    static getNodeRegex():RegExp{
        return /^node:.*/
    }
    
    static getClientRegex():RegExp{
        return  /\.client(\.[jt]sx?)?$/
    }
}