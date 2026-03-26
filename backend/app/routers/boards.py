from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.board import Board
from app.schemas.board import BoardCreate, BoardUpdate, BoardResponse, BoardListItem

router = APIRouter()

@router.get("/", response_model=List[BoardListItem])
def list_boards(db: Session = Depends(get_db)):
    boards = db.query(Board).order_by(Board.updated_at.desc()).all()
    return boards

@router.post("/", response_model=BoardResponse)
def create_board(board: BoardCreate, db: Session = Depends(get_db)):
    db_board = Board(title=board.title)
    db.add(db_board)
    db.commit()
    db.refresh(db_board)
    return db_board

@router.get("/{board_id}", response_model=BoardResponse)
def get_board(board_id: str, db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    return board

@router.put("/{board_id}", response_model=BoardResponse)
def update_board(board_id: str, board_update: BoardUpdate, db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    if board_update.title is not None:
        board.title = board_update.title
    if board_update.canvas_json is not None:
        board.canvas_json = board_update.canvas_json
    db.commit()
    db.refresh(board)
    return board

@router.delete("/{board_id}")
def delete_board(board_id: str, db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    db.delete(board)
    db.commit()
    return {"detail": "Board deleted"}
