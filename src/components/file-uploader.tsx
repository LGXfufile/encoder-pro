'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File as FileIcon, X, CheckCircle, AlertCircle, Loader2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { useFileUpload } from '@/hooks/use-file-upload';
import { cn } from '@/lib/utils';

export function FileUploader() {
  const [files, setFiles] = useState<File[]>([]);
  const { mutate: uploadFiles, isPending, progress, data, reset, error } = useFileUpload();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 10) {
      toast.error('最多只能上传10个文件');
      return;
    }
    // Check total size
    const totalSize = acceptedFiles.reduce((acc, file) => acc + file.size, 0);
    if (totalSize > 200 * 1024 * 1024) {
      toast.error('总文件大小不能超过200MB');
      return;
    }

    setFiles(acceptedFiles);
    reset(); // Reset previous state
  }, [reset]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 10,
    // Accept text and excel
    accept: {
      'text/*': [],
      'application/json': [],
      'application/xml': [],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/csv': ['.csv'],
      'text/plain': ['.txt', '.log', '.md']
    }
  });

  const handleRemoveFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    if (files.length === 0) return;
    uploadFiles(files);
  };

  const handleDownload = () => {
    if (!data) return;
    const url = URL.createObjectURL(data.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = data.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      {/* Upload Zone */}
      {!data && (
        <div
          {...getRootProps()}
          className={cn(
            "border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 ease-in-out cursor-pointer group",
            isDragActive ? "border-blue-500 bg-blue-50/50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/50"
          )}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            <div className={cn(
              "p-4 rounded-full bg-gray-100 transition-colors duration-300",
              isDragActive ? "bg-blue-100 text-blue-600" : "text-gray-500 group-hover:text-gray-700"
            )}>
              <Upload className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xl font-medium text-gray-900">
                {isDragActive ? "释放文件以添加" : "拖拽文件到这里，或点击上传"}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                支持 TXT, CSV, JSON, XML, Excel (XLS/XLSX) 等 • 最大 200MB
              </p>
            </div>
          </div>
        </div>
      )}

      {/* File List */}
      {files.length > 0 && !data && (
        <Card className="border-0 shadow-lg ring-1 ring-gray-200/50">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">待处理文件 ({files.length})</h3>
              <Button 
                onClick={handleUpload} 
                disabled={isPending}
                className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-6 transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    处理中...
                  </>
                ) : (
                  "开始转码"
                )}
              </Button>
            </div>
            
            <div className="space-y-2">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 group hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <span className="text-sm text-gray-700 truncate">{file.name}</span>
                    <span className="text-xs text-gray-400">({(file.size / 1024).toFixed(1)} KB)</span>
                  </div>
                  {!isPending && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleRemoveFile(idx); }}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {isPending && (
              <div className="space-y-2 mt-4">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>上传与处理中...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Success State */}
      {data && (
        <div className="text-center space-y-6 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-green-100 text-green-600 mb-4">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900">转码完成！</h2>
          <p className="text-gray-500 max-w-md mx-auto">
            您的文件已成功转换为 UTF-8 编码。
            {files.length > 1 && " 所有文件已打包为 ZIP。"}
          </p>
          
          <div className="flex gap-4 justify-center">
             <Button 
              onClick={handleDownload} 
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8 shadow-lg hover:shadow-xl transition-all"
            >
              <Download className="mr-2 h-5 w-5" />
              下载文件
            </Button>
            <Button 
              variant="outline" 
              onClick={() => { setFiles([]); reset(); }}
              size="lg"
              className="rounded-full px-8"
            >
              处理更多
            </Button>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 flex items-center gap-3 text-red-800">
          <AlertCircle className="w-5 h-5" />
          <p>处理失败，请稍后重试。原因: {error.message}</p>
        </div>
      )}
    </div>
  );
}
