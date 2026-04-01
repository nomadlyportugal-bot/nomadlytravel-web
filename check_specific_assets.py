import paramiko
import sys
HOST = "ftp.cluster120.hosting.ovh.net"
PORT = 22
USER = "guestalgif"
PASS = "Gabriel95"
try:
    transport = paramiko.Transport((HOST, PORT))
    transport.connect(username=USER, password=PASS)
    sftp = paramiko.SFTPClient.from_transport(transport)
    
    files_to_check = [
        "nomadly/assets/index-puh2M6-m.js",
        "nomadly/assets/index-CIlAZYDz.css"
    ]
    
    for f in files_to_check:
        try:
            stat = sftp.stat(f)
            print(f"FOUND: {f} (size: {stat.st_size} bytes)")
        except FileNotFoundError:
            print(f"MISSING: {f}")
        except Exception as e:
            print(f"ERROR checking {f}: {e}")
            
    sftp.close()
    transport.close()
except Exception as e:
    print(f"Connection error: {e}")
