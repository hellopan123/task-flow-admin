/* eslint-disable unicorn/prefer-code-point */
/* eslint-disable unicorn/text-encoding-identifier-case */
import CryptoJS from 'crypto-js';

/**
 * 特点：类型安全、减少循环、统一编码、支持批量处理
 */
class OptimizedSignature {
  private readonly defaultOptions: SignatureOptions = {
    filterEmpty: true,
    ignoreKeys: ['sign', 'signature'],
    charset: 'UTF-8',
    urlEncode: true,
    timestampTolerance: 300_000, // 5分钟（毫秒）
    nonceCacheTTL: 600_000,
    checkNonce: false,
  };

  private nonceCache = new Map<string, number>();
  private options: SignatureOptions;

  constructor(options: Partial<SignatureOptions> = {}) {
    this.options = { ...this.defaultOptions, ...options };
  }

  /**
   * 检查nonce防止重放攻击
   */
  checkNonce(nonce: string, ttl: number = this.options.nonceCacheTTL): void {
    const now = Date.now();
    const cachedTimestamp = this.nonceCache.get(nonce);

    if (cachedTimestamp && now - cachedTimestamp < ttl) {
      throw new Error('请求重复');
    }

    // 清理过期的nonce
    this.cleanupNonceCache(ttl);

    this.nonceCache.set(nonce, now);
  }

  /**
   * 生成签名（主方法）
   */
  generate(
    data: Record<string, any>,
    secret: string,
    customOptions: Partial<SignatureOptions> = {},
  ): string {
    const options = { ...this.options, ...customOptions };

    // 1. 克隆并预处理数据
    let processedData = this.cloneAndFilter(data, options);

    // 2. 排序数据
    processedData = this.sortObject(processedData);

    // 3. 构建签名字符串
    const stringToSign = this.buildQueryString(processedData, options);

    // 4. 添加密钥并生成签名
    const finalString = `${stringToSign}&timestamp=${options.timestamp}&nonce=${options.nonce}${secret}`;
    // console.log(stringToSign, 'finalString', finalString);
    return this.md5(finalString);
  }

  // 生成32位随机串
  generateNonce() {
    const chars =
      '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let nonce = '';
    for (let i = 0; i < 32; i++) {
      nonce += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return nonce;
  }

  /**
   * 哈希函数
   */
  async hash(
    data: Record<string, any>,
    secret: string,
    _algorithm: string = 'sha256',
  ): Promise<string> {
    const options = { ...this.options };
    // 1. 克隆并预处理数据
    let processedData = this.cloneAndFilter(data, options);

    // 2. 排序数据
    processedData = this.sortObject(processedData);

    // 3. 构建签名字符串
    const stringToSign = this.buildQueryString(processedData, options);
    // 使用Web Crypto API（现代浏览器支持）
    if (window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(stringToSign);
      const key = encoder.encode(secret);

      try {
        const cryptoKey = await window.crypto.subtle.importKey(
          'raw',
          key,
          { name: 'HMAC', hash: { name: 'SHA-256' } },
          false,
          ['sign'],
        );
        const signature = await window.crypto.subtle.sign(
          'HMAC',
          cryptoKey,
          data,
        );
        return [...new Uint8Array(signature)]
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      } catch {
        return CryptoJS.HmacSHA256(stringToSign, secret).toString();
      }
    }

    // 降级方案：使用crypto-js
    return CryptoJS.HmacSHA256(stringToSign, secret).toString();
  }
  /**
   * 验证签名
   */
  verify(
    data: {
      nonce: string;
      sign?: string;
      signature?: string;
      timestamp?: number;
    },
    secret: string,
    options: Partial<SignatureOptions> = {},
  ): Promise<boolean> {
    const mergedOptions = { ...this.options, ...options };
    const signature = data.signature || data.sign;

    if (!signature) {
      return Promise.reject(new Error('签名参数不存在'));
    }

    // 检查时间戳
    if (mergedOptions.timestampTolerance > 0) {
      const now = Date.now();
      const timestamp = data.timestamp || 0;
      if (Math.abs(now - timestamp) > mergedOptions.timestampTolerance) {
        return Promise.reject(new Error('请求已过期'));
      }
    }

    // 检查nonce
    if (mergedOptions.checkNonce && data.nonce) {
      this.checkNonce(data.nonce, mergedOptions.nonceCacheTTL);
    }

    // 生成期望的签名
    const expectedSignature = this.generate(data, secret, mergedOptions);

    // 安全比较
    return Promise.resolve(this.safeCompare(signature, expectedSignature));
  }
  /**
   * 构建查询字符串（单次递归）
   */
  private buildQueryString(
    obj: Record<string, any>,
    options: SignatureOptions,
    prefix = '',
  ): string {
    const parts: string[] = [];
    // console.log(obj, 'obj -----');
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}[${key}]` : key;
      // console.log(value, fullKey, 'buildQueryString');
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        // 处理嵌套对象
        parts.push(this.buildQueryString(value, options, fullKey));
      } else if (Array.isArray(value)) {
        // 处理数组
        value.forEach((item, index) => {
          if (item && typeof item === 'object') {
            parts.push(
              this.buildQueryString(item, options, `${fullKey}[${index}]`),
            );
          } else {
            const encodedValue = options.urlEncode
              ? encodeURIComponent(this.normalizeString(item, options.charset))
              : this.normalizeString(item, options.charset);
            parts.push(
              `${encodeURIComponent(fullKey)}[${index}]=${encodedValue}`,
            );
          }
        });
      } else {
        const normalizedValue = this.normalizeString(value, options.charset);
        const encodedKey = options.urlEncode
          ? encodeURIComponent(fullKey)
          : fullKey;
        const encodedValue = options.urlEncode
          ? encodeURIComponent(normalizedValue)
          : normalizedValue;
        // console.log(options, 'options');
        parts.push(`${encodedKey}=${encodedValue}`);
      }
    }

    return parts.join('&');
  }

  /**
   * 清理nonce缓存
   */
  private cleanupNonceCache(ttl: number): void {
    const now = Date.now();
    for (const [nonce, timestamp] of this.nonceCache.entries()) {
      if (now - timestamp > ttl) {
        this.nonceCache.delete(nonce);
      }
    }
  }

  /**
   * 克隆并过滤数据（单次遍历）
   */
  private cloneAndFilter(obj: any, options: SignatureOptions): any {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj
        .map((item) => this.cloneAndFilter(item, options))
        .filter((item) => !options.filterEmpty || !this.isEmpty(item));
    }

    const result: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      // 跳过忽略的键
      if (options.ignoreKeys.includes(key)) {
        continue;
      }

      // 过滤空值
      if (options.filterEmpty && this.isEmpty(value)) {
        continue;
      }

      // 递归处理嵌套对象
      const filteredValue = this.cloneAndFilter(value, options);
      if (!options.filterEmpty || !this.isEmpty(filteredValue)) {
        result[key] = filteredValue;
      }
    }

    return result;
  }

  /**
   * 检查是否为空值
   */
  private isEmpty(value: any): boolean {
    if (value === null || value === undefined) {
      return true;
    }

    if (typeof value === 'string' && value.trim() === '') {
      return true;
    }

    if (Array.isArray(value) && value.length === 0) {
      return true;
    }

    if (typeof value === 'object' && Object.keys(value).length === 0) {
      return true;
    }

    return false;
  }

  private md5(string: string): string {
    return CryptoJS.MD5(string).toString();
  }

  /**
   * 字符串规范化
   */
  private normalizeString(str: any, charset: string): string {
    if (str === null || str === undefined) {
      return '';
    }

    let result = String(str);

    // 移除不可见字符（保留空格）
    // eslint-disable-next-line no-control-regex
    result = result.replaceAll(/[\u0000-\u0009\v\f\u000E-\u001F\u007F]/g, '');

    // 标准化换行符
    result = result.replaceAll(/\r\n|\r/g, '\n');

    // 字符编码处理（简化版，实际应用中可能需要更复杂的处理）
    if (charset !== 'UTF-8') {
      console.warn(
        `字符编码转换: ${charset} -> UTF-8 (浏览器环境通常使用UTF-8)`,
      );
    }

    return result;
  }

  /**
   * 安全字符串比较
   */
  private safeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }

  /**
   * 排序对象（递归）
   */
  private sortObject(obj: any): any {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.sortObject(item));
    }

    const sorted: Record<string, any> = {};
    Object.keys(obj)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
      .forEach((key) => {
        sorted[key] = this.sortObject(obj[key]);
      });

    return sorted;
  }
}

/**
 * 签名配置选项
 */
export interface SignatureOptions {
  filterEmpty: boolean;
  ignoreKeys: string[];
  charset: string;
  urlEncode: boolean;
  timestampTolerance: number;
  nonceCacheTTL: number;
  checkNonce: boolean;
  timestamp?: string;
  nonce?: string;
}

// 单例模式导出
export const encrypt = new OptimizedSignature();
