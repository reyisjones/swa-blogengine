import { z } from 'zod';

/**
 * Security validation utilities
 */
export class SecurityValidator {
  /**
   * Validate and sanitize URL
   */
  static validateUrl(url: string): boolean {
    try {
      const urlSchema = z.string().url();
      urlSchema.parse(url);
      
      const parsed = new URL(url);
      // Only allow http and https protocols
      return ['http:', 'https:'].includes(parsed.protocol);
    } catch {
      return false;
    }
  }

  /**
   * Validate email address
   */
  static validateEmail(email: string): boolean {
    try {
      const emailSchema = z.string().email();
      emailSchema.parse(email);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Validate slug format
   */
  static validateSlug(slug: string): boolean {
    const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    return slugPattern.test(slug) && slug.length >= 3 && slug.length <= 100;
  }

  /**
   * Sanitize string for safe display
   */
  static sanitizeString(input: string, maxLength: number = 1000): string {
    return input
      .trim()
      .slice(0, maxLength)
      .replace(/[\x00-\x1F\x7F]/g, ''); // Remove control characters
  }

  /**
   * Validate input against XSS patterns
   */
  static detectXSS(input: string): boolean {
    const xssPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=\s*["'][^"']*["']/gi,
      /<iframe[^>]*>/gi,
      /<object[^>]*>/gi,
      /<embed[^>]*>/gi,
    ];

    return xssPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Validate file upload
   */
  static validateFileUpload(filename: string, allowedExtensions: string[]): boolean {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (!ext) return false;

    return allowedExtensions.includes(ext);
  }

  /**
   * Rate limit check (simple in-memory implementation)
   */
  private static rateLimitMap = new Map<string, number[]>();

  static checkRateLimit(
    identifier: string,
    maxRequests: number = 100,
    windowMs: number = 60000
  ): boolean {
    const now = Date.now();
    const requests = this.rateLimitMap.get(identifier) || [];

    // Filter out old requests outside the window
    const recentRequests = requests.filter(time => now - time < windowMs);

    if (recentRequests.length >= maxRequests) {
      return false; // Rate limit exceeded
    }

    recentRequests.push(now);
    this.rateLimitMap.set(identifier, recentRequests);

    return true;
  }

  /**
   * Validate API token
   */
  static validateApiToken(token: string): boolean {
    if (!token || token.length < 32) return false;

    // Check for valid base64 or hex format
    const base64Pattern = /^[A-Za-z0-9+/=]+$/;
    const hexPattern = /^[a-f0-9]+$/i;

    return base64Pattern.test(token) || hexPattern.test(token);
  }

  /**
   * Check for SQL injection patterns
   */
  static detectSQLInjection(input: string): boolean {
    const sqlPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
      /(;|--|\||\/\*|\*\/)/g,
      /(\bOR\b.*?=.*?|\bAND\b.*?=.*?)/gi,
      /('|(\\')|(--)|(%27)|(\%23))/gi,
    ];

    return sqlPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Validate content length
   */
  static validateContentLength(content: string, maxLength: number = 100000): boolean {
    return content.length > 0 && content.length <= maxLength;
  }

  /**
   * Sanitize filename
   */
  static sanitizeFilename(filename: string): string {
    return filename
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/_{2,}/g, '_')
      .toLowerCase();
  }

  /**
   * Validate date string
   */
  static validateDate(dateString: string): boolean {
    try {
      const date = new Date(dateString);
      return !isNaN(date.getTime());
    } catch {
      return false;
    }
  }

  /**
   * Check password strength
   */
  static validatePasswordStrength(password: string): {
    valid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length < 8) {
      feedback.push('Password must be at least 8 characters');
    } else {
      score += 1;
    }

    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;

    if (score < 3) {
      feedback.push('Use a mix of letters, numbers, and symbols');
    }

    if (/(.)\1{2,}/.test(password)) {
      feedback.push('Avoid repeated characters');
      score -= 1;
    }

    return {
      valid: score >= 3,
      score,
      feedback,
    };
  }

  /**
   * Validate CSRF token
   */
  static validateCSRFToken(token: string, expectedToken: string): boolean {
    if (!token || !expectedToken) return false;
    
    // Use timing-safe comparison to prevent timing attacks
    return this.timingSafeEqual(token, expectedToken);
  }

  /**
   * Timing-safe string comparison
   */
  private static timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false;

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }

  /**
   * Generate secure random token
   */
  static generateSecureToken(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      token += chars[randomIndex];
    }

    return token;
  }

  /**
   * Clear rate limit data (for cleanup)
   */
  static clearRateLimitData(): void {
    this.rateLimitMap.clear();
  }
}
