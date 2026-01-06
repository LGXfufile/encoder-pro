import { FileUploader } from '@/components/file-uploader';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-white">
      <div className="w-full max-w-4xl space-y-12">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Encoder Pro
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            专业级多格式转码工具。将 Excel、CSV、TXT 等文件一键转换为标准的 UTF-8 编码。
            <br />
            极简，极速，安全。
          </p>
        </div>

        <FileUploader />

        <footer className="pt-12 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Encoder Pro. Built for professionals.</p>
        </footer>
      </div>
    </main>
  );
}
