import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

db_url = os.getenv("DATABASE_URL")

def migrate():
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        print("Adicionando colunas à tabela weapon_stats...")
        cur.execute("""
            ALTER TABLE weapon_stats 
            ADD COLUMN IF NOT EXISTS damage INTEGER DEFAULT 0,
            ADD COLUMN IF NOT EXISTS shots_fired INTEGER DEFAULT 0,
            ADD COLUMN IF NOT EXISTS hits_head INTEGER DEFAULT 0,
            ADD COLUMN IF NOT EXISTS hits_chest INTEGER DEFAULT 0,
            ADD COLUMN IF NOT EXISTS hits_stomach INTEGER DEFAULT 0,
            ADD COLUMN IF NOT EXISTS hits_arms INTEGER DEFAULT 0,
            ADD COLUMN IF NOT EXISTS hits_legs INTEGER DEFAULT 0;
        """)
        
        print("Adicionando colunas à tabela player_stats...")
        cur.execute("""
            ALTER TABLE player_stats 
            ADD COLUMN IF NOT EXISTS rating NUMERIC DEFAULT 0.0,
            ADD COLUMN IF NOT EXISTS adr NUMERIC DEFAULT 0.0;
        """)
        
        conn.commit()
        cur.close()
        conn.close()
        print("Migração concluída com sucesso!")
    except Exception as e:
        print(f"Erro na migração: {e}")

if __name__ == "__main__":
    migrate()
