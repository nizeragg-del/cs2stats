import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    DATABASE_URL = os.getenv("DATABASE_URL")
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
    TEMP_STORAGE_PATH = os.getenv("TEMP_STORAGE_PATH", "/tmp/demos")
    MAX_DEMO_SIZE_MB = int(os.getenv("MAX_DEMO_SIZE_MB", "300"))
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
    
    # Ensure temp path exists
    os.makedirs(TEMP_STORAGE_PATH, exist_ok=True)

config = Config()
