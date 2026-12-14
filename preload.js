const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('appli', {
  taille: facteur => ipcRenderer.send('taille', facteur),
  lister: dossier => ipcRenderer.invoke('lister', dossier),
  debut: chemin => ipcRenderer.invoke('debut', chemin),
  choisirDossier: () => ipcRenderer.invoke('choisirDossier'),
  pochettesDefaut: () => ipcRenderer.invoke('pochettesDefaut')
});
