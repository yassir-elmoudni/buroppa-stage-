# Buropa Voice Assistant

Une application React moderne pour l'assistance vocale avec enregistrement audio, transcription en temps réel et traitement de produits.

## 🚀 Fonctionnalités

### ✅ Fonctionnalités principales
- **Enregistrement audio** avec sauvegarde automatique
- **Transcription en temps réel** avec Web Speech API
- **Interface multilingue** (français, anglais, arabe)
- **Visualisation audio** avec cercle réactif
- **Service de traitement** qui simule une API
- **Affichage des produits** dans une grille responsive

### 🎯 Technologies utilisées
- **React 18** - Interface utilisateur
- **Web Speech API** - Transcription vocale
- **MediaRecorder API** - Enregistrement audio
- **Web Audio API** - Visualisation audio
- **CSS Grid & Flexbox** - Design responsive

## 📦 Installation

1. **Cloner le projet**
```bash
git clone [URL_DU_REPO]
cd stg-buropa-web
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Démarrer l'application**
```bash
npm start
```

L'application sera accessible sur `http://localhost:3000`

## 🎤 Utilisation

1. **Sélectionnez une langue** (français, anglais, arabe)
2. **Entrez votre nom** et cliquez sur "Continuer"
3. **Cliquez sur le bouton microphone** 🎤 pour commencer l'enregistrement
4. **Parlez** - vous verrez la transcription en temps réel
5. **Cliquez sur le bouton stop** ⏹️ pour arrêter l'enregistrement
6. **Attendez le traitement** et observez les produits affichés

## 📁 Structure du projet

```
stg-buropa-web/
├── public/
│   ├── index.html
│   └── audio/          # Fichiers audio enregistrés
├── src/
│   ├── services/
│   │   ├── dummy.js    # Données factices
│   │   └── service.js  # Service API
│   ├── App.js
│   ├── VoiceScreen.js  # Écran principal
│   ├── LanguageScreen.js
│   └── i18n.js         # Traductions
└── package.json
```

## 🔧 Configuration

### Variables d'environnement
Aucune variable d'environnement requise pour le moment.

### Navigateurs supportés
- **Chrome** (recommandé pour Web Speech API)
- **Firefox**
- **Safari**
- **Edge**

## 🎯 Fonctionnalités détaillées

### Enregistrement audio
- Format : WebM avec codec Opus
- Sauvegarde automatique dans `/public/audio/`
- Téléchargement automatique du fichier

### Transcription
- API Web Speech du navigateur
- Support multilingue
- Transcription en temps réel

### Interface utilisateur
- Design moderne et responsive
- Animations fluides
- Indicateurs visuels d'état

## 🚀 Déploiement

### Build de production
```bash
npm run build
```

### Déploiement sur GitHub Pages
1. Créez un nouveau repository sur GitHub
2. Poussez le code
3. Activez GitHub Pages dans les paramètres

## 📝 Notes techniques

- L'API Web Speech fonctionne principalement sur Chrome
- Les fichiers audio sont sauvegardés localement
- Le service simule un appel API (remplacez par votre vraie API)

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Poussez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👨‍💻 Auteur

Développé avec ❤️ pour l'assistance vocale moderne. 