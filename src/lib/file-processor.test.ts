import { describe, it, expect } from 'vitest';
import { processFile, detectEncoding } from './file-processor';
import iconv from 'iconv-lite';

describe('File Processor', () => {
  it('should detect and convert GBK text to UTF-8', async () => {
    // A longer string to ensure detection works
    const originalText = '这是一个测试文件，用于测试编码转换功能。你好，世界！';
    const gbkBuffer = iconv.encode(originalText, 'gbk');
    
    const result = await processFile(gbkBuffer, 'test.txt');
    
    // jschardet usually returns GB2312 for GBK
    expect(['gb2312', 'gbk']).toContain(result.originalEncoding.toLowerCase());
    expect(result.content.toString('utf-8')).toBe(originalText);
  });

  it('should handle UTF-8 text correctly', async () => {
    const originalText = 'This is a UTF-8 test.';
    const buffer = Buffer.from(originalText, 'utf-8');
    
    const result = await processFile(buffer, 'test.txt');
    
    expect(['ascii', 'utf-8']).toContain(result.originalEncoding.toLowerCase());
    expect(result.content.toString('utf-8')).toBe(originalText);
  });
});
