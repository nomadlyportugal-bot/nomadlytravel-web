
import paramiko

# SFTP Credentials
HOST = "ftp.cluster120.hosting.ovh.net"
PORT = 22
USER = "guestalgif"
PASS = "Gabriel95"

def main():
    print("Connecting to SFTP to explore directories...")
    transport = paramiko.Transport((HOST, PORT))
    transport.connect(username=USER, password=PASS)
    sftp = paramiko.SFTPClient.from_transport(transport)
    print("Connected!")

    # List root directory
    print("\n--- Root Directory Listing ---")
    try:
        for entry in sftp.listdir_attr("."):
             print(f"{entry.longname}")
    except Exception as e:
        print(f"Error listing root: {e}")

    # Try to list 'www' if it exists
    print("\n--- 'www' Directory Listing (if exists) ---")
    try:
        for entry in sftp.listdir_attr("www"):
             print(f"{entry.longname}")
    except Exception as e:
        print(f"Error listing 'www': {e}")
        
    sftp.close()
    transport.close()

if __name__ == "__main__":
    main()
