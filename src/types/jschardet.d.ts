declare module 'jschardet' {
  export interface DetectionResult {
    encoding: string | null;
    confidence: number;
  }
  export function detect(input: string | Buffer): DetectionResult;
  export function detectAll(input: string | Buffer): DetectionResult[];
}
