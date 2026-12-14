const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

app.commandLine.appendSwitch('enable-transparent-visuals');

const LARGEUR = 320, HAUTEUR = 602;
const AUDIO = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i;
let fenetre;
let autorises = new Set();

function creerFenetre() {
  fenetre = new BrowserWindow({
    width: LARGEUR, height: HAUTEUR,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    hasShadow: false,
    title: 'iPod nano',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  fenetre.loadFile('index.html');
}

ipcMain.on('taille', (e, facteur) => {
  if (!fenetre || typeof facteur !== 'number' || facteur < 0.4 || facteur > 2) return;
  fenetre.webContents.setZoomFactor(facteur);
  fenetre.setSize(Math.round(LARGEUR * facteur), Math.round(HAUTEUR * facteur));
});

function fouiller(dossier, profondeur = 0, trouves = []) {
  let elements;
  try { elements = fs.readdirSync(dossier, { withFileTypes: true }); } catch { return trouves; }
  for (const el of elements) {
    if (el.name.startsWith('.')) continue;
    const chemin = path.join(dossier, el.name);
    if (el.isDirectory() && profondeur < 3) fouiller(chemin, profondeur + 1, trouves);
    else if (el.isFile() && AUDIO.test(el.name)) trouves.push(chemin);
  }
  return trouves;
}

ipcMain.handle('lister', (e, dossier) => {
  if (!dossier || !fs.existsSync(dossier)) dossier = app.getPath('music');
  const chemins = fouiller(dossier).sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
  autorises = new Set(chemins);
  return {
    dossier,
    sons: chemins.map(c => ({
      chemin: c,
      url: pathToFileURL(c).href,
      nom: path.basename(c),
      taille: fs.statSync(c).size
    }))
  };
});

ipcMain.handle('debut', (e, chemin) => {
  if (!autorises.has(chemin)) return null;
  const fd = fs.openSync(chemin, 'r');
  try {
    const tete = Buffer.alloc(10);
    fs.readSync(fd, tete, 0, 10, 0);
    if (tete.toString('latin1', 0, 3) !== 'ID3') return tete;
    const taille = (tete[6] << 21) | (tete[7] << 14) | (tete[8] << 7) | tete[9];
    const tout = Buffer.alloc(10 + Math.min(taille, 15e6));
    fs.readSync(fd, tout, 0, tout.length, 0);
    return tout;
  } finally { fs.closeSync(fd); }
});

ipcMain.handle('pochettesDefaut', () => {
  const dossier = path.join(__dirname, 'pochettes');
  let noms = [];
  try { noms = fs.readdirSync(dossier).filter(n => /\.(png|jpe?g|webp|gif)$/i.test(n)); } catch {}
  return noms.sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }))
             .map(n => pathToFileURL(path.join(dossier, n)).href);
});

ipcMain.handle('choisirDossier', async () => {
  const r = await dialog.showOpenDialog(fenetre, { title: 'Choisis ton dossier de musique', properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});

app.whenReady().then(() => setTimeout(creerFenetre, 300));
app.on('window-all-closed', () => app.quit());
