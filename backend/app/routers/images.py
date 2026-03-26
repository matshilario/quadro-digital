import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.image import Image
from app.schemas.image import ImageUploadResponse
from app.config import settings

router = APIRouter()

ALLOWED_TYPES = {"image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml"}

@router.post("/", response_model=ImageUploadResponse)
async def upload_image(
    board_id: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="File type not allowed")

    content = await file.read()
    if len(content) > settings.max_file_size:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    ext = os.path.splitext(file.filename or "image.png")[1]
    stored_filename = f"{uuid.uuid4()}{ext}"

    board_dir = os.path.join(settings.upload_dir, "images", board_id)
    os.makedirs(board_dir, exist_ok=True)

    file_path = os.path.join(board_dir, stored_filename)
    with open(file_path, "wb") as f:
        f.write(content)

    relative_path = f"images/{board_id}/{stored_filename}"

    db_image = Image(
        board_id=board_id,
        original_filename=file.filename or "image.png",
        stored_filename=stored_filename,
        file_path=relative_path,
        mime_type=file.content_type,
        file_size=len(content)
    )
    db.add(db_image)
    db.commit()
    db.refresh(db_image)

    return ImageUploadResponse(
        id=db_image.id,
        url=f"/uploads/{relative_path}",
        original_filename=db_image.original_filename,
        mime_type=db_image.mime_type,
        file_size=db_image.file_size,
        created_at=db_image.created_at
    )

@router.delete("/{image_id}")
def delete_image(image_id: str, db: Session = Depends(get_db)):
    image = db.query(Image).filter(Image.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")

    full_path = os.path.join(settings.upload_dir, image.file_path)
    if os.path.exists(full_path):
        os.remove(full_path)

    db.delete(image)
    db.commit()
    return {"detail": "Image deleted"}
