import os
import paramiko
from stat import S_ISDIR
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Configuration SFTP (OVH)
# Ces variables doivent être définies dans votre fichier .env ou exportées
HOST = os.getenv("SFTP_HOST", "ftp.cluster120.hosting.ovh.net")
PORT = int(os.getenv("SFTP_PORT", 22))
USER = os.getenv("SFTP_USER", "votre_login")
PASSWORD = os.getenv("SFTP_PASS", "votre_mot_de_passe")
REMOTE_PATH = os.getenv("SFTP_REMOTE_PATH", "/home/votre_login/www")
LOCAL_PATH = "dist"

def sftp_upload_dir(sftp, local_dir, remote_dir):
    """Téléverse un dossier récursivement via SFTP"""
    print(f"Création/Vérification du dossier distant : {remote_dir}")
    try:
        sftp.mkdir(remote_dir)
    except IOError:
        pass  # Le dossier existe déjà

    for item in os.listdir(local_dir):
        local_path = os.path.join(local_dir, item)
        remote_path = os.path.join(remote_dir, item)

        if os.path.isfile(local_path):
            print(f"Envoi du fichier : {local_path} -> {remote_path}")
            sftp.put(local_path, remote_path)
        elif os.path.isdir(local_path):
            sftp_upload_dir(sftp, local_path, remote_path)

def main():
    if not os.path.exists(LOCAL_PATH):
        print(f"Erreur : Le dossier {LOCAL_PATH} n'existe pas. Lancez 'npm run build' d'abord.")
        return

    print(f"Connexion à {HOST}...")
    transport = paramiko.Transport((HOST, PORT))
    
    try:
        transport.connect(username=USER, password=PASSWORD)
        sftp = paramiko.SFTPClient.from_transport(transport)
        
        print("Début du téléchargement vers OVH...")
        sftp_upload_dir(sftp, LOCAL_PATH, REMOTE_PATH)
        
        print("\n--- DÉPLOIEMENT RÉUSSI ---")
        print(f"Votre site est en ligne sur {HOST}")
        
    except Exception as e:
        print(f"Erreur lors du déploiement : {e}")
    finally:
        transport.close()

if __name__ == "__main__":
    main()
