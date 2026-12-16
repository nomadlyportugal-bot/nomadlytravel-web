import os
import paramiko
from dotenv import load_dotenv

def main():
    load_dotenv()
    
    HOST = os.getenv("SFTP_HOST", "ftp.cluster120.hosting.ovh.net")
    PORT = int(os.getenv("SFTP_PORT", 22))
    USER = os.getenv("SFTP_USER", "guestalgif")
    PASSWORD = os.getenv("SFTP_PASS", "Liana93200")
    REMOTE_PATH = os.getenv("SFTP_REMOTE_PATH", "/home/guestalgif/www")
    
    print("Connexion au serveur au secours du site...")
    
    transport = paramiko.Transport((HOST, PORT))
    try:
        transport.connect(username=USER, password=PASSWORD)
        sftp = paramiko.SFTPClient.from_transport(transport)
        
        target_file = f"{REMOTE_PATH}/index.html"
        backup_file = f"{REMOTE_PATH}/index_nomadly_erreur.html"
        
        print(f"Tentative de désactivation du fichier {target_file}...")
        
        try:
            # On le renomme au lieu de le supprimer pour être sûr à 100%
            sftp.rename(target_file, backup_file)
            print("✅ SUCCÈS : Le fichier index.html de Nomadly a été retiré de l'affichage principal.")
            print("👉 Si IWWO était un site WordPress / PHP, il vient de réapparaître instantanément ! Actualisez votre navigateur.")
        except IOError:
            print("⚠️ Le fichier index.html a déjà été renommé ou est introuvable.")
            
    except Exception as e:
        print(f"❌ Erreur de connexion: {e}")
    finally:
        transport.close()

if __name__ == "__main__":
    main()
