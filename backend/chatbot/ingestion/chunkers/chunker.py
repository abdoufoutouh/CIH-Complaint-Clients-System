"""
Script de chunking pour les fichiers FAQ JSONL.
Convertit les paires question/réponse en chunks formatés pour le RAG.
"""
import json
import os
from pathlib import Path


def chunk_faq_jsonl(input_file: str, output_file: str, categorie: str = "general") -> int:
    """
    Lit un fichier JSONL FAQ et crée des chunks formatés.
    
    Args:
        input_file: Chemin vers le fichier JSONL d'entrée
        output_file: Chemin vers le fichier JSONL de sortie
        categorie: Catégorie par défaut si non présente dans les données
    
    Returns:
        Nombre de chunks générés
    """
    
    chunks = []
    
    # Lecture du fichier JSONL
    with open(input_file, 'r', encoding='utf-8') as f:
        for line_num, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
                
            try:
                # Parsing
                entry = json.loads(line)
                
                # Extraction des champs
                chunk_id = entry.get('id', f'chunk_{line_num}')
                question = entry.get('objet', '')
                reponse = entry.get('reponse', '')
                
                # Créer du texte formaté
                content = f"Q: {question}\nR: {reponse}"
                
                # Création du chunk avec "content" au lieu de "text"
                chunk = {
                    'id': chunk_id,
                    'content': content,
                    'categorie': entry.get('categorie', categorie)
                }
                
                chunks.append(chunk)
                
            except json.JSONDecodeError as e:
                print(f"Erreur JSON à la ligne {line_num}: {e}")
                continue
    
    # Créer le dossier de sortie s'il n'existe pas
    output_path = Path(output_file)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    # Sauvegarde des chunks
    with open(output_file, 'w', encoding='utf-8') as f:
        for chunk in chunks:
            f.write(json.dumps(chunk, ensure_ascii=False) + '\n')
    
    return len(chunks)


def main():
    """Fonction principale"""
    
    # Configuration des chemins 
    input_file = "../../../../data/raw/bank_faq.jsonl"
    output_file = "../../../../data/processed/bank_faq_chunks.jsonl"
    
    # Vérifier que le fichier d'entrée existe
    if not os.path.exists(input_file):
        print(f"Erreur: Le fichier {input_file} n'existe pas.")
        return
    
    print(f"Lecture du fichier: {input_file}")
    print(f"Sauvegarde dans: {output_file}")
    
    # Effectuer le chunking
    num_chunks = chunk_faq_jsonl(input_file, output_file, categorie="general")
    
    print(f"✅ Chunking terminé!")
    print(f"📊 Nombre de chunks générés: {num_chunks}")


if __name__ == "__main__":
    main()
