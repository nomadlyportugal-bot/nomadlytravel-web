import paramiko
HOST = "ftp.cluster120.hosting.ovh.net"
PORT = 22
USER = "guestalgif"
PASS = "Gabriel95"
transport = paramiko.Transport((HOST, PORT))
transport.connect(username=USER, password=PASS)
sftp = paramiko.SFTPClient.from_transport(transport)
ovhconfig_content = """app.engine.version=8.2
container.image=stable64
environment=production
http.firewall=none
app.engine=php
"""
with sftp.file(".ovhconfig", "w") as f:
    f.write(ovhconfig_content.encode())
print("Successfully updated .ovhconfig")
sftp.close()
transport.close()
