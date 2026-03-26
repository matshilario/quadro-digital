import { apiPost, apiDelete } from './client';

interface ImageUploadResult {
  id: string;
  url: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
}

export async function uploadImage(boardId: string, file: File): Promise<ImageUploadResult> {
  const formData = new FormData();
  formData.append('board_id', boardId);
  formData.append('file', file);
  return apiPost('/api/images', formData);
}

export async function deleteImage(id: string): Promise<void> {
  return apiDelete(`/api/images/${id}`);
}
