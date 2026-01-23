try:
    from awpy import DemoParser
    print("Sucesso: Importado DemoParser")
except ImportError:
    try:
        from awpy import Demo
        print("Sucesso: Importado Demo")
    except ImportError as e:
        print(f"Erro: {e}")

import awpy
print(f"Diretório de awpy: {dir(awpy)}")
