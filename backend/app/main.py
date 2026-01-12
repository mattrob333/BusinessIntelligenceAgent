"""
Business Intelligence Agent - FastAPI Backend
"""
import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routes.analyze import router as analyze_router

# Load environment variables from backend/.env
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path, override=True)

# Create FastAPI app
app = FastAPI(
    title="Business Intelligence Agent",
    description="AI-powered business research and social strategy generator",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze_router)


@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "ok", "message": "Business Intelligence Agent API"}


@app.get("/health")
async def health():
    """Health check"""
    return {"status": "healthy"}
