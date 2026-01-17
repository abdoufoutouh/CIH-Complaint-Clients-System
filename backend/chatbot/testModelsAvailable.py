import google.generativeai as genai
import os
from dotenv import load_dotenv

# Charger les variables d'environnement depuis .env
load_dotenv()

# Récupérer la clé API
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("❌ GEMINI_API_KEY manquant dans le fichier .env")

# Configurer Gemini avec la clé API
genai.configure(api_key=api_key)

print("📋 Liste des modèles disponibles :")
for m in genai.list_models():
    print(m.name, " | methods:", m.supported_generation_methods)
