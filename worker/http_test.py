from supabase import create_client, Client
import os
from dotenv import load_dotenv

load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_ANON_KEY")

print(f"Testando conexão HTTP com {url}...")
try:
    supabase: Client = create_client(url, key)
    res = supabase.table("matches").select("count", count="exact").limit(1).execute()
    print(f"SUCESSO! Total de matches no banco: {res.count}")
except Exception as e:
    print(f"FALHA: {e}")
