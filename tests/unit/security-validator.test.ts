import { describe, it, expect, afterEach } from 'vitest';
import { SecurityValidator } from '../../src/blog-engine/security-validator';

describe('SecurityValidator', () => {
  afterEach(() => {
    SecurityValidator.clearRateLimitData();
  });

  describe('validateUrl', () => {
    it('should validate correct URLs', () => {
      expect(SecurityValidator.validateUrl('https://example.com')).toBe(true);
      expect(SecurityValidator.validateUrl('http://example.com/path')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(SecurityValidator.validateUrl('not-a-url')).toBe(false);
      expect(SecurityValidator.validateUrl('javascript:alert(1)')).toBe(false);
      expect(SecurityValidator.validateUrl('ftp://example.com')).toBe(false);
    });
  });

  describe('validateEmail', () => {
    it('should validate correct email addresses', () => {
      expect(SecurityValidator.validateEmail('test@example.com')).toBe(true);
      expect(SecurityValidator.validateEmail('user.name@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(SecurityValidator.validateEmail('not-an-email')).toBe(false);
      expect(SecurityValidator.validateEmail('@example.com')).toBe(false);
      expect(SecurityValidator.validateEmail('test@')).toBe(false);
    });
  });

  describe('validateSlug', () => {
    it('should validate correct slugs', () => {
      expect(SecurityValidator.validateSlug('valid-slug')).toBe(true);
      expect(SecurityValidator.validateSlug('another-valid-slug-123')).toBe(true);
    });

    it('should reject invalid slugs', () => {
      expect(SecurityValidator.validateSlug('Invalid Slug')).toBe(false);
      expect(SecurityValidator.validateSlug('slug_with_underscores')).toBe(false);
      expect(SecurityValidator.validateSlug('ab')).toBe(false); // Too short
    });
  });

  describe('sanitizeString', () => {
    it('should remove control characters', () => {
      const input = 'Hello\x00World\x1F';
      const output = SecurityValidator.sanitizeString(input);
      
      expect(output).toBe('HelloWorld');
    });

    it('should trim whitespace', () => {
      const input = '  Hello World  ';
      const output = SecurityValidator.sanitizeString(input);
      
      expect(output).toBe('Hello World');
    });

    it('should respect max length', () => {
      const input = 'A'.repeat(2000);
      const output = SecurityValidator.sanitizeString(input, 100);
      
      expect(output.length).toBe(100);
    });
  });

  describe('detectXSS', () => {
    it('should detect script tags', () => {
      expect(SecurityValidator.detectXSS('<script>alert(1)</script>')).toBe(true);
      expect(SecurityValidator.detectXSS('<SCRIPT>alert(1)</SCRIPT>')).toBe(true);
    });

    it('should detect javascript: protocol', () => {
      expect(SecurityValidator.detectXSS('javascript:alert(1)')).toBe(true);
    });

    it('should detect event handlers', () => {
      expect(SecurityValidator.detectXSS('<img onerror="alert(1)">')).toBe(true);
      expect(SecurityValidator.detectXSS('<div onclick="alert(1)">')).toBe(true);
    });

    it('should not flag safe content', () => {
      expect(SecurityValidator.detectXSS('<p>Safe content</p>')).toBe(false);
      expect(SecurityValidator.detectXSS('Normal text')).toBe(false);
    });
  });

  describe('validateFileUpload', () => {
    it('should allow permitted extensions', () => {
      expect(SecurityValidator.validateFileUpload('image.jpg', ['jpg', 'png'])).toBe(true);
      expect(SecurityValidator.validateFileUpload('document.pdf', ['pdf', 'doc'])).toBe(true);
    });

    it('should reject forbidden extensions', () => {
      expect(SecurityValidator.validateFileUpload('script.exe', ['jpg', 'png'])).toBe(false);
      expect(SecurityValidator.validateFileUpload('file', ['jpg'])).toBe(false);
    });
  });

  describe('checkRateLimit', () => {
    it('should allow requests under limit', () => {
      expect(SecurityValidator.checkRateLimit('user1', 5, 60000)).toBe(true);
      expect(SecurityValidator.checkRateLimit('user1', 5, 60000)).toBe(true);
    });

    it('should block requests over limit', () => {
      for (let i = 0; i < 5; i++) {
        SecurityValidator.checkRateLimit('user2', 5, 60000);
      }
      
      expect(SecurityValidator.checkRateLimit('user2', 5, 60000)).toBe(false);
    });

    it('should track different identifiers separately', () => {
      SecurityValidator.checkRateLimit('user3', 2, 60000);
      SecurityValidator.checkRateLimit('user3', 2, 60000);
      
      expect(SecurityValidator.checkRateLimit('user4', 2, 60000)).toBe(true);
    });
  });

  describe('validateApiToken', () => {
    it('should validate valid tokens', () => {
      const validToken = 'a'.repeat(32);
      expect(SecurityValidator.validateApiToken(validToken)).toBe(true);
    });

    it('should reject invalid tokens', () => {
      expect(SecurityValidator.validateApiToken('short')).toBe(false);
      expect(SecurityValidator.validateApiToken('')).toBe(false);
    });
  });

  describe('detectSQLInjection', () => {
    it('should detect SQL keywords', () => {
      expect(SecurityValidator.detectSQLInjection('SELECT * FROM users')).toBe(true);
      expect(SecurityValidator.detectSQLInjection('DROP TABLE users')).toBe(true);
    });

    it('should detect SQL injection patterns', () => {
      expect(SecurityValidator.detectSQLInjection("' OR '1'='1")).toBe(true);
      expect(SecurityValidator.detectSQLInjection('1; DROP TABLE users--')).toBe(true);
    });

    it('should not flag normal content', () => {
      expect(SecurityValidator.detectSQLInjection('Normal blog content')).toBe(false);
    });
  });

  describe('validateContentLength', () => {
    it('should accept content within limits', () => {
      expect(SecurityValidator.validateContentLength('Valid content', 1000)).toBe(true);
    });

    it('should reject empty content', () => {
      expect(SecurityValidator.validateContentLength('', 1000)).toBe(false);
    });

    it('should reject content exceeding limit', () => {
      const longContent = 'A'.repeat(101);
      expect(SecurityValidator.validateContentLength(longContent, 100)).toBe(false);
    });
  });

  describe('sanitizeFilename', () => {
    it('should sanitize special characters', () => {
      expect(SecurityValidator.sanitizeFilename('file name!.jpg')).toBe('file_name_.jpg');
    });

    it('should convert to lowercase', () => {
      expect(SecurityValidator.sanitizeFilename('MyFile.JPG')).toBe('myfile.jpg');
    });

    it('should collapse multiple underscores', () => {
      expect(SecurityValidator.sanitizeFilename('file___name.jpg')).toBe('file_name.jpg');
    });
  });

  describe('validateDate', () => {
    it('should validate correct date strings', () => {
      expect(SecurityValidator.validateDate('2025-01-15')).toBe(true);
      expect(SecurityValidator.validateDate('2025-01-15T10:30:00Z')).toBe(true);
    });

    it('should reject invalid date strings', () => {
      expect(SecurityValidator.validateDate('not-a-date')).toBe(false);
      expect(SecurityValidator.validateDate('2025-13-45')).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate strong passwords', () => {
      const result = SecurityValidator.validatePasswordStrength('StrongP@ssw0rd');
      
      expect(result.valid).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(3);
    });

    it('should reject weak passwords', () => {
      const result = SecurityValidator.validatePasswordStrength('weak');
      
      expect(result.valid).toBe(false);
      expect(result.feedback.length).toBeGreaterThan(0);
    });

    it('should penalize repeated characters', () => {
      const result = SecurityValidator.validatePasswordStrength('Passsssword1!');
      
      expect(result.score).toBeLessThan(5);
    });
  });

  describe('validateCSRFToken', () => {
    it('should validate matching tokens', () => {
      const token = 'csrf-token-123';
      expect(SecurityValidator.validateCSRFToken(token, token)).toBe(true);
    });

    it('should reject mismatched tokens', () => {
      expect(SecurityValidator.validateCSRFToken('token1', 'token2')).toBe(false);
    });

    it('should reject empty tokens', () => {
      expect(SecurityValidator.validateCSRFToken('', 'token')).toBe(false);
    });
  });

  describe('generateSecureToken', () => {
    it('should generate token of specified length', () => {
      const token = SecurityValidator.generateSecureToken(32);
      expect(token.length).toBe(32);
    });

    it('should generate unique tokens', () => {
      const token1 = SecurityValidator.generateSecureToken(32);
      const token2 = SecurityValidator.generateSecureToken(32);
      
      expect(token1).not.toBe(token2);
    });

    it('should use only allowed characters', () => {
      const token = SecurityValidator.generateSecureToken(100);
      expect(/^[A-Za-z0-9]+$/.test(token)).toBe(true);
    });
  });
});
