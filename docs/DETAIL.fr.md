# Melon

Consultez les classements Melon, titres, albums, artistes et playlists directement dans DeepSeek Harness via le serveur MCP Melon de Kakao Entertainment (bêta), sans clé ni connexion Melon.

Ceci n'est pas un plugin officiel de Melon ou DeepSeek.

## Utilisation

1. Activez **Melon** dans l'écran des plugins DSH.
2. Posez votre question naturellement ou utilisez `/melon` (avec Espace ou Tab pour parcourir `chart`, `search`, `info`, `artist`, `new`, `genre`, `playlist`, `plays`, `play`, `ask`). `/melon` seul affiche le top 10 en temps réel.
3. Chaque résultat non vide est enregistré en `.md`, `.csv` et `.txt` dans le dossier `멜론/` de votre espace de travail.

## Limites

- **Quantité et taille** : Jusqu'à 30 titres par appel de classement, 100 résultats par page de recherche et 200 ID pour détails/liens ([détails](endpoints.md)).
- **Limitation de débit** : Aucune limite publiée, mais une centaine d'appels en quelques secondes sont bloqués un court instant. Le script envoie au plus 4 requêtes à la fois et, en cas de blocage, attend puis réessaie.
- **Connexion et droits** : Lecture seule sans connexion ; les fonctions liées à un compte Melon personnel ne sont pas accessibles.
- **Fraîcheur des données** : TOP 100 horaire, classements quotidiens/hebdomadaires selon Melon.
- **Fonctions non prises en charge** : Classements d'albums, archives datées, paroles, lecture audio directe dans DSH et outils de compte.
- **État du service** : Serveur MCP en bêta, susceptible d'évoluer sans préavis.
- **Coût** : Gratuit ; l'écoute complète sur Melon peut exiger un abonnement.
- **Confidentialité et stockage** : Seules les requêtes et ID Melon sont envoyés ; les exports restent dans `멜론/` du dossier de travail.
- **Région et langue** : Plateforme coréenne ; utilisez le nom anglais pour les artistes internationaux. Interface disponible en 9 langues.
- **Réseau** : Accès Internet requis vers `https://mcp.melon.com/mcp`.
