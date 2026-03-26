from pydantic import BaseModel
from datetime import datetime

class ImageUploadResponse(BaseModel):
    id: str
    url: str
    original_filename: str
    mime_type: str
    file_size: int
    created_at: datetime

    class Config:
        from_attributes = True
