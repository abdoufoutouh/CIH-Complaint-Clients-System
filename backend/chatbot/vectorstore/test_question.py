import faiss
import pickle
from sentence_transformers import SentenceTransformer
from typing import Dict


def parse_content(content: str) -> Dict[str, str]:
    """
    Extrait question et réponse d'un contenu formaté "Q: question\nR: réponse".
    Retourne un dict {"question": str, "answer": str}.
    """
    if not content.startswith("Q: "):
        return {"question": content.strip(), "answer": "Réponse non disponible"}

    end_question = content.find("\nR: ")
    if end_question != -1:
        question = content[3:end_question].strip()
        answer = content[end_question + 4 :].strip()
    else:
        question = content[3:].strip()
        answer = "Réponse non disponible"

    return {"question": question, "answer": answer}


def main():
    # Charger index et métadonnées
    index = faiss.read_index("bank_faq.index")
    with open("bank_faq.pkl", "rb") as f:
        metadata = pickle.load(f)

    print(f"✅ Index chargé avec {index.ntotal} vecteurs")
    print(f"📚 {len(metadata)} documents dans les métadonnées")

    # Embedding model
    model = SentenceTransformer("all-MiniLM-L6-v2")

    # Exemple de requête utilisateur
    query = "Comment puis-je bloquer ma carte perdue"
    query_emb = model.encode([query], convert_to_numpy=True)

    # Recherche FAISS
    distances, indices = index.search(query_emb, k=5)

    print(f"\n🔍 Résultats pour: '{query}'\n")
    for rank, idx in enumerate(indices[0]):
        if idx >= len(metadata):
            continue

        doc = metadata[idx]
        parsed = parse_content(doc["content"])

        print(f"({rank+1}) Score={distances[0][rank]:.4f} | ID: {doc['id']}")
        print(f"    Q: {parsed['question']}")
        print(f"    R: {parsed['answer']}")
        print(f"    Catégorie: {doc.get('categorie', 'N/A')}\n")


if __name__ == "__main__":
    main()
