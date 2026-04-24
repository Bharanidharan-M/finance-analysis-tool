# from fastapi import FastAPI
# from app.upload_router import router as upload_router
# from app.process import router as process_router
# from app.analytics_api import router as analytics_router
# from app.ai_api import router as ai_router
# from app.nlp_api import router as nlp_router


# app = FastAPI(title="Finance Analytics MVP")

# app.include_router(upload_router)
# app.include_router(process_router)
# app.include_router(analytics_router)
# app.include_router(ai_router)
# app.include_router(nlp_router)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.upload_router import router as upload_router
from app.process import router as process_router
from app.analytics_api import router as analytics_router
from app.ai_api import router as ai_router
from app.nlp_api import router as nlp_router
from app.auth.auth_router import router as auth_router
from app.auth.admin_router import router as admin_router


app = FastAPI(title="Finance Analytics MVP")

# ✅ ADD CORS MIDDLEWARE (Step 2)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ REGISTER ROUTERS
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(upload_router)
app.include_router(process_router)
app.include_router(analytics_router)
app.include_router(ai_router)
app.include_router(nlp_router)