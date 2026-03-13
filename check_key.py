import os
from dotenv import load_dotenv

# Принудительно загружаем из файла, перетирая системные переменные
load_dotenv(override=True)
key = os.getenv("OPENAI_API_KEY")

print(f"--- ПРОВЕРКА КЛЮЧА ---")
if not key:
    print("❌ Ключ вообще не найден!")
else:
    print(f"Ключ в памяти: {key[:12]}...{key[-8:]}")
    print(f"Длина: {len(key)}")
    
    from openai import OpenAI
    client = OpenAI(api_key=key)
    try:
        client.models.list()
        print("✅ УСПЕХ: OpenAI принял этот ключ!")
    except Exception as e:
        print(f"❌ ОШИБКА OpenAI: {e}")
