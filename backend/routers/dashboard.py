from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from services.dashboard import DashboardService
from dependencies.auth import get_current_user
from models.user import User
from services.profiler import PipelineTimer

router = APIRouter()

@router.get("/")
def get_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        user_id = current_user.id
        timer = PipelineTimer("dashboard_aggregation", user_id=user_id)
        timer.start()

        with timer.track_stage("dashboard_data_aggregation"):
            data = DashboardService.get_dashboard_data(db, user_id)

        timer.finish("success")
        timer.save_to_db(db, user_id_override=user_id)
        return data
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred while loading the dashboard."
        )
