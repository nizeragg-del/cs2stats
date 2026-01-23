import sqlalchemy
import sys

# Variações para testar
password = "@991864089aA"
project_ref = "knukvsqklwdomnzygpiv"
host = "aws-0-sa-east-1.pooler.supabase.com"

tests = [
    # 1. Usuário com ponto (Padrão Pooler) na porta 5432
    f"postgresql://postgres.{project_ref}:%40991864089aA@{host}:5432/postgres?sslmode=require",
    # 2. Usuário com ponto na porta 6543
    f"postgresql://postgres.{project_ref}:%40991864089aA@{host}:6543/postgres?sslmode=require",
    # 3. Tentando passar o ref no host (se suportado)
    f"postgresql://postgres:%40991864089aA@{project_ref}.supabase.co:5432/postgres?sslmode=require",
]

for i, url in enumerate(tests, 1):
    print(f"\n--- Teste {i} ---")
    print(f"URL: {url}")
    try:
        engine = sqlalchemy.create_engine(url)
        with engine.connect() as conn:
            print("SUCESSO! Conectado.")
            break
    except Exception as e:
        print(f"FALHA: {e}")
