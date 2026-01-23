import socket
import sys

host = "aws-0-sa-east-1.pooler.supabase.com"
try:
    print(f"Resolvendo {host}...")
    ip = socket.gethostbyname(host)
    print(f"Sucesso! IP: {ip}")
except Exception as e:
    print(f"Falha na resolução: {e}")
