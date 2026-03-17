# 🎵 iTunes Top Songs — v3

## Lancer

```bash
# Stopper l'ancien conteneur si nécessaire
docker stop itunes-app && docker rm itunes-app

# Build
docker build -t itunes-v3 .

# Run
docker run -d -p 3000:3000 --name itunes-app itunes-v3

# Logs (pour déboguer)
docker logs itunes-app
```

## Ouvrir
```
http://localhost:3000
```
