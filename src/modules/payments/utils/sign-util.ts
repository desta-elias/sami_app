import * as crypto from 'crypto';

// Fields not participating in signature
const EXCLUDE_FIELDS = [
  'sign',
  'sign_type',
  'header',
  'refund_info',
  'openType',
  'raw_request',
  'biz_content',
];

export class SignUtil {
  /**
   * Check if a value should be included in signature (not empty/null/undefined)
   */
  private static isValidValue(value: any): boolean {
    if (value === null || value === undefined) {
      return false;
    }
    // Also exclude empty strings
    if (typeof value === 'string' && value.trim() === '') {
      return false;
    }
    return true;
  }

  /**
   * Sign request object with RSA-SHA256
   */
  static signRequestObject(requestObject: any, privateKey: string): string {
    const fields: string[] = [];
    const fieldMap: Record<string, any> = {};

    for (const key in requestObject) {
      if (EXCLUDE_FIELDS.indexOf(key) >= 0) {
        continue;
      }
      // Skip fields with empty/null/undefined values
      if (!this.isValidValue(requestObject[key])) {
        continue;
      }
      fields.push(key);
      fieldMap[key] = requestObject[key];
    }

    // Fields in "biz_content" must participate in signature
    if (requestObject.biz_content) {
      const biz = requestObject.biz_content;
      for (const key in biz) {
        if (EXCLUDE_FIELDS.indexOf(key) >= 0) {
          continue;
        }
        // Skip fields with empty/null/undefined values
        if (!this.isValidValue(biz[key])) {
          continue;
        }
        fields.push(key);
        fieldMap[key] = biz[key];
      }
    }

    // Sort by ASCII
    fields.sort();

    const signStrList: string[] = [];
    for (let i = 0; i < fields.length; i++) {
      const key = fields[i];
      signStrList.push(key + '=' + fieldMap[key]);
    }

    const signOriginStr = signStrList.join('&');
    console.log('signOriginStr', signOriginStr);
    return this.signString(signOriginStr, privateKey);
  }

  /**
   * Sign string with RSA-SHA256
   */
  static signString(text: string, privateKey: string): string {
    const sign = crypto.createSign('SHA256withRSA');
    sign.update(text, 'utf8');
    
    // Handle different private key formats
    let key = privateKey;
    if (!privateKey.includes('-----BEGIN')) {
      // If it's just the raw key, wrap it
      key = `-----BEGIN PRIVATE KEY-----\n${privateKey}\n-----END PRIVATE KEY-----`;
    }
    
    const signature = sign.sign(key, 'base64');
    return signature;
  }

  /**
   * Verify signature
   */
  static verifySignature(text: string, signature: string, publicKey: string): boolean {
    const verify = crypto.createVerify('SHA256withRSA');
    verify.update(text, 'utf8');
    
    // Handle different public key formats
    let key = publicKey;
    if (!publicKey.includes('-----BEGIN')) {
      key = `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`;
    }
    
    return verify.verify(key, signature, 'base64');
  }

  /**
   * Create timestamp in seconds
   */
  static createTimeStamp(): string {
    return Math.round(new Date().getTime() / 1000) + '';
  }

  /**
   * Create a 32-character random string
   */
  static createNonceStr(): string {
    const chars = [
      '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
      'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
      'U', 'V', 'W', 'X', 'Y', 'Z'
    ];
    let str = '';
    for (let i = 0; i < 32; i++) {
      const index = Math.floor(Math.random() * 36);
      str += chars[index];
    }
    return str;
  }

  /**
   * Create merchant order ID
   */
  static createMerchantOrderId(): string {
    return new Date().getTime().toString();
  }

  /**
   * Build raw request string for Telebirr redirect
   */
  static buildRawRequest(params: {
    appid: string;
    merch_code: string;
    nonce_str: string;
    prepay_id: string;
    timestamp: string;
    sign: string;
  }): string {
    const rawRequest = [
      'appid=' + params.appid,
      'merch_code=' + params.merch_code,
      'nonce_str=' + params.nonce_str,
      'prepay_id=' + params.prepay_id,
      'timestamp=' + params.timestamp,
      'sign=' + params.sign,
      'sign_type=SHA256WithRSA',
    ].join('&');
    return rawRequest;
  }

  /**
   * Sort object by keys and create query string
   */
  static createQueryString(params: Record<string, any>): string {
    const keys = Object.keys(params).sort();
    const pairs: string[] = [];
    for (const key of keys) {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        pairs.push(key + '=' + params[key]);
      }
    }
    return pairs.join('&');
  }
}
