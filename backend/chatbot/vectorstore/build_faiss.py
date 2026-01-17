import json
import os
import faiss
import pickle
import numpy as np
from sentence_transformers import SentenceTransformer

# === CONFIG ===
DATA_PATH = "../../../data/processed/bank_faq_chunks.jsonl"
INDEX_PATH = "bank_faq.index"
META_PATH = "bank_faq.pkl"
TEXT_FIELD = "content"  # Nom du champ qui contient le texte à encoder

def extract_question_from_content(content):
    """
    Extrait la question du contenu formaté "Q: question\nR: réponse"
    """
    if content.startswith("Q: "):
        # Trouve la fin de la question (avant "R: ")
        end_question = content.find("\nR: ")
        if end_question != -1:
            return content[3:end_question].strip()  # Enlève "Q: " et les espaces
        else:
            # Si pas de "R: ", prend tout le contenu après "Q: "
            return content[3:].strip()
    else:
        # Fallback: retourne le contenu complet si pas de format Q/R
        return content

# === STEP 1: Charger le modèle d'embeddings ===
print("🔄 Chargement du modèle d'embedding...")
model = SentenceTransformer('all-MiniLM-L6-v2')

# === STEP 2: Lire les chunks depuis le fichier JSONL ===
print("📂 Lecture du dataset...")
docs = []
questions = []
with open(DATA_PATH, "r", encoding="utf-8") as f:
    for line in f:
        doc = json.loads(line)
        docs.append(doc)
        # Extraire uniquement la question du contenu
        question = extract_question_from_content(doc["content"])
        questions.append(question)

print(f"📝 Extrait {len(questions)} questions pour l'embedding...")

# === STEP 3: Générer les embeddings à partir des questions uniquement ===
print(f"✍️ Génération des embeddings pour {len(questions)} questions...")
embeddings = model.encode(questions, convert_to_numpy=True)
embeddings = embeddings.astype("float32")

# === STEP 4: Construire l'index FAISS ===
dimension = embeddings.shape[1]
index = faiss.IndexFlatL2(dimension)  # Similarité avec L2 (cosine aussi possible)
index.add(embeddings)

# === STEP 5: Sauvegarder l'index et les métadonnées ===
print("💾 Sauvegarde de l'index FAISS...")
faiss.write_index(index, INDEX_PATH)

# Sauvegarder toutes les métadonnées (y compris les réponses complètes)
with open(META_PATH, "wb") as f:
    pickle.dump(docs, f)

print("✅ Index sauvegardé avec succès !")
print(f"   -> {INDEX_PATH} (embeddings des questions uniquement)")
print(f"   -> {META_PATH} (métadonnées complètes avec réponses)")
print(f"   -> {len(questions)} questions indexées")
