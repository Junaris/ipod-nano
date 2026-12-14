# Manuel d'installation : iPod nano flottant

Lecteur de musique en forme d'iPod nano, qui flotte au-dessus des fenêtres.
Testé sur Ubuntu (GNOME).

## 1. Ce qu'il faut avant

- Ubuntu 22.04 ou plus récent
- Une connexion internet (pour la première installation)
- Git et Node.js :

    sudo apt update
    sudo apt install -y git nodejs npm

## 2. Télécharger et installer

    cd ~
    git clone https://github.com/TON-PSEUDO/ipod-nano.git
    cd ipod-nano
    npm install

Important : le projet doit être dans ~/ipod-nano (le lanceur utilise ce chemin).

## 3. Premier lancement

    npm start

Au tout premier lancement, Electron télécharge son moteur (environ 100 Mo) :
patiente une à deux minutes.

## 4. Ajouter l'icône dans les applications

    chmod +x ~/ipod-nano/lancer.sh
    cat > ~/.local/share/applications/ipod-nano.desktop <<FIN
    [Desktop Entry]
    Type=Application
    Name=iPod nano
    Comment=Mon lecteur de musique flottant
    Exec=$HOME/ipod-nano/lancer.sh
    Icon=audio-x-generic
    Terminal=false
    Categories=AudioVideo;Audio;
    StartupWMClass=ipod-nano
    FIN
    update-desktop-database ~/.local/share/applications

Ensuite : touche Windows, taper "iPod", clic droit sur l'icône, "Épingler au dock".

Pour une icône perso : mettre une image PNG carrée (fond transparent)
dans ~/ipod-nano/icone.png, puis remplacer la ligne Icon= par :
Icon=/home/TON-NOM/ipod-nano/icone.png

## 5. Raccourci dans le Terminal (facultatif)

    echo "alias ipod='~/ipod-nano/lancer.sh &'" >> ~/.bashrc
    source ~/.bashrc

Ensuite, taper simplement : ipod

## 6. Utilisation

| Action | Comment |
|---|---|
| Déplacer l'iPod | Cliquer-glisser sur la partie argentée |
| Lecture / pause | Bouton bas de la molette, ou Espace |
| Son suivant / précédent | Boutons droite / gauche, ou flèches |
| Liste des sons | Bouton MENU |
| Réglages | Survoler l'iPod, puis bouton ⚙ en haut |
| Ajouter des sons en plus | Bouton + en haut |
| Changer la taille | Réglages, ou touches + et - |
| Mode aléatoire | Icône 🔀 en haut de l'écran, ou touche A |
| Changer une pochette | Cliquer sur la pochette |
| Fermer | Bouton × en haut à droite |

L'iPod lit tout seul le dossier Musique (et ses sous-dossiers).
Pour un autre dossier : Réglages, puis "Changer de dossier".

## 7. Mettre à jour

    cd ~/ipod-nano
    git pull
    npm install

## 8. Problèmes fréquents

- Rien ne se passe quand je clique sur l'icône
  -> Lancer ~/ipod-nano/lancer.sh dans le Terminal, puis lire l'erreur :
     cat ~/ipod-nano/journal.txt

- Erreur "SUID sandbox helper" ou "sandbox"
  -> Toujours lancer avec lancer.sh ou npm start (ils ajoutent --no-sandbox).

- Messages "GetVSyncParametersIfAvailable() failed"
  -> Sans gravité, ce sont des avertissements de la carte graphique.

- Fond noir autour de l'iPod au lieu de transparent
  -> Fermer et relancer. Si ça continue, ajouter --disable-gpu à la fin
     de la ligne exec dans lancer.sh.

- L'iPod ne reste pas au-dessus des autres fenêtres
  -> Vérifier que --ozone-platform=x11 est bien dans lancer.sh.

## 9. Désinstaller

    rm -rf ~/ipod-nano
    rm ~/.local/share/applications/ipod-nano.desktop
