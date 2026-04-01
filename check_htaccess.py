import paramiko
HOST = "ftp.cluster120.hosting.ovh.net"
PORT = 22
USER = "guestalgif"
PASS = "Gabriel95"
transport = paramiko.Transport((HOST, PORT))
transport.connect(username=USER, password=PASS)
sftp = paramiko.SFTPClient.from_transport(transport)
print("\n--- nomadly/.htaccess ---")
try:
    with sftp.file("nomadly/.htaccess", "r") as f:
        print(f.read().decode())
except Exception as e:
    print(e)
print("\n--- nomadly/index.html (first 20 lines) ---")
try:
    with sftp.file("nomadly/index.html", "r") as f:
        print(f.read().decode().splitlines()[:20])
except Exception as e:
    print(e)
sftp.close()
transport.close()
