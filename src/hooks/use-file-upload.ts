import { useMutation } from '@tanstack/react-query';
import axios, { AxiosProgressEvent } from 'axios';
import { useState } from 'react';

export interface UploadResult {
  data: Blob;
  fileName: string;
}

export function useFileUpload() {
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: async (files: File[]): Promise<UploadResult> => {
      setProgress(0);
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file));

      const response = await axios.post('/api/convert', formData, {
        responseType: 'blob',
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
          const total = progressEvent.total || 0;
          if (total > 0) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / total);
            // Don't set to 100 immediately, leave it for processing phase
            setProgress(percentCompleted > 95 ? 95 : percentCompleted);
          }
        },
      });

      let fileName = 'download';
      const disposition = response.headers['content-disposition'];
      
      if (disposition) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(disposition);
        if (matches != null && matches[1]) { 
          fileName = matches[1].replace(/['"]/g, '');
          fileName = decodeURIComponent(fileName);
        }
      }
      
      // Fallback if regex fails or header missing but we know it's zip
      if (response.headers['content-type'] === 'application/zip' && !fileName.endsWith('.zip')) {
        fileName = 'converted_files.zip';
      }

      return { data: response.data, fileName };
    },
    onSuccess: () => {
      setProgress(100);
    },
    onError: () => {
      setProgress(0);
    }
  });

  return {
    ...mutation,
    progress,
    reset: () => {
      mutation.reset();
      setProgress(0);
    }
  };
}
