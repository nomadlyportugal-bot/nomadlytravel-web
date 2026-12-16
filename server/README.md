# Serveur VPS Hetzner CCX33

Guide de déploiement complet:
1. Commander Hetzner CCX33 Ubuntu 24.04
2. Se connecter en SSH
3. `git clone` ou copier les fichiers
4. Remplir `.env` depuis `.env.example`
5. `chmod +x setup.sh && ./setup.sh`
6. Configurer DNS: `api.nomadly.com → IP_SERVEUR`, `nomadly.com → IP_SERVEUR`, `iwwo.com → IP_SERVEUR`
7. Certbot SSL: `certbot --nginx -d api.nomadly.com -d nomadly.com -d www.nomadly.com -d iwwo.com -d www.iwwo.com`
8. Test: `curl https://api.nomadly.com/health`
