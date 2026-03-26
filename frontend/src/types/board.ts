export interface BoardMeta {
  id: string;
  title: string;
  thumbnail?: string;
  created_at: string;
  updated_at: string;
}

export interface Board extends BoardMeta {
  canvas_json: string;
}
