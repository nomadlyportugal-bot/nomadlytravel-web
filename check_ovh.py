import paramiko
HOST = "ftp.cluster120.hosting.ovh.net"
PORT = 22
USER = "guestalgif"
PASS = "Gabriel95"

transport = paramiko.Transport((HOST, PORT))
transport.connect(username=USER, password=PASS)
sftp = paramiko.SFTPClient.from_transport(transport)

print("--- nomadly ---")
try:
    for entry in sftp.listdir_attr("nomadly"):
        print(entry.longname)
except Exception as e:
    print(e)

print("\n--- .htaccess ---")
try:
    with sftp.file(".htaccess", "r") as f:
        print(f.read().decode())
except Exception as e:
    print(e)

print("\n--- .ovhconfig ---")
try:
    with sftp.file(".ovhconfig", "r") as f:
        print(f.read().decode())
except Exception as e:
    print(e)
    
print("\n--- www/.htaccess ---")
try:
    with sftp.file("www/.htaccess", "r") as f:
        print(f.read().decode())
except Exception as e:
    print(e)

sftp.close()
transport.close()
