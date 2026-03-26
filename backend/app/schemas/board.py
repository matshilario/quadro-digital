from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class BoardCreate(BaseModel):
    title: str = "Novo Quadro"

class BoardUpdate(BaseModel):
    title: Optional[str] = None
    canvas_json: Optional[str] = None

class BoardResponse(BaseModel):
    id: str
    title: str
    canvas_json: str
    thumbnail: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class BoardListItem(BaseModel):
    id: str
    title: str
    thumbnail: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
