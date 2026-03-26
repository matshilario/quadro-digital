import { apiGet, apiPost, apiPut, apiDelete } from './client';
import { Board, BoardMeta } from '@/types/board';

export async function listBoards(): Promise<BoardMeta[]> {
  return apiGet('/api/boards');
}

export async function getBoard(id: string): Promise<Board> {
  return apiGet(`/api/boards/${id}`);
}

export async function createBoard(title: string = 'Novo Quadro'): Promise<Board> {
  return apiPost('/api/boards', { title });
}

export async function updateBoard(id: string, data: { title?: string; canvas_json?: string }): Promise<Board> {
  return apiPut(`/api/boards/${id}`, data);
}

export async function deleteBoard(id: string): Promise<void> {
  return apiDelete(`/api/boards/${id}`);
}
