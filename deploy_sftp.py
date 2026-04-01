
import os
import paramiko
from stat import S_ISDIR

# SFTP Credentials
HOST = "ftp.cluster120.hosting.ovh.net"  # Cluster 120 (User provided)
PORT = 22
USER = "guestalgif"
PASS = "Gabriel95"
REMOTE_PATH = "/home/guestalgif/nomadly"  # Correct web root for nomadlytravel.com

def put_dir(sftp, local_dir, remote_dir):
    # Ensure remote directory exists
    try:
        sftp.mkdir(remote_dir)
        print(f"Created remote directory: {remote_dir}")
    except IOError:
        pass  # Directory likely already exists

    for item in os.listdir(local_dir):
        local_path = os.path.join(local_dir, item)
        remote_path = f"{remote_dir}/{item}"

        if os.path.isfile(local_path):
            print(f"Uploading {item}...")
            sftp.put(local_path, remote_path)
        elif os.path.isdir(local_path):
            put_dir(sftp, local_path, remote_path)

def main():
    print("Connecting to SFTP...")
    
    max_retries = 3
    for attempt in range(max_retries):
        try:
            transport = paramiko.Transport((HOST, PORT))
            transport.connect(username=USER, password=PASS)
            sftp = paramiko.SFTPClient.from_transport(transport)
            print("Connected!")
            break
        except EOFError as e:
            print(f"Connection attempt {attempt + 1} failed with EOFError.")
            if attempt < max_retries - 1:
                import time
                print("Retrying in 3 seconds...")
                time.sleep(3)
            else:
                print("Max retries reached. SFTP server is closing the connection. Please try again later.")
                return
        except Exception as e:
            print(f"Connection error: {e}")
            return
    
    local_dist_path = "dist"
    
    if not os.path.exists(local_dist_path):
        print("Error: 'dist' folder not found. Run 'npm run build' first.")
        return

    print(f"Uploading '{local_dist_path}' to '{REMOTE_PATH}'...")
    put_dir(sftp, local_dist_path, REMOTE_PATH)
    
    sftp.close()
    transport.close()
    print("Deployment complete!")

if __name__ == "__main__":
    main()
