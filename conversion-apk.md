# Guide : Générer un APK avec Vue.js + Ionic + Capacitor (Linux / Android Studio)

Ce guide récapitule toutes les étapes pour compiler votre application **Vue.js + Ionic**, configurer le chemin d'Android Studio via `CAPACITOR_ANDROID_STUDIO_PATH` et générer un fichier **APK**.

---

## 1. Configurer `CAPACITOR_ANDROID_STUDIO_PATH` (Linux)

Par défaut, Capacitor cherche Android Studio dans `/usr/local/android-studio/bin/studio.sh`. S'il est installé ailleurs sur votre machine, suivez ces étapes :

### Trouver le chemin réel de `studio.sh`
```bash
find / -name "studio.sh" 2>/dev/null
```
*(Emplacements fréquents : `/opt/android-studio/bin/studio.sh`, `~/android-studio/bin/studio.sh`, ou `/snap/android-studio/current/android-studio/bin/studio.sh`)*

### Définir la variable d'environnement
Remplacez `/chemin/reel/vers/android-studio/bin/studio.sh` par le résultat obtenu ci-dessus :

```bash
# Pour la session de terminal actuelle uniquement :
export CAPACITOR_ANDROID_STUDIO_PATH="/chemin/reel/vers/android-studio/bin/studio.sh"

# Pour l'enregistrer de façon permanente (Bash) :
echo 'export CAPACITOR_ANDROID_STUDIO_PATH="/chemin/reel/vers/android-studio/bin/studio.sh"' >> ~/.bashrc
source ~/.bashrc

# Pour l'enregistrer de façon permanente (Zsh) :
echo 'export CAPACITOR_ANDROID_STUDIO_PATH="/chemin/reel/vers/android-studio/bin/studio.sh"' >> ~/.zshrc
source ~/.zshrc
```

### Vérifier la configuration
```bash
echo "$CAPACITOR_ANDROID_STUDIO_PATH"
```

---

## 2. Initialiser Android (à faire une seule fois)

À la racine de votre projet Vue.js / Ionic :

```bash
# 1. Compiler l'application web
npm run build

# 2. Installer le package Android de Capacitor et créer le dossier android/
npm install @capacitor/android
npx cap add android
```

---

## 3. Mettre à jour et ouvrir dans Android Studio

À chaque fois que vous modifiez votre code Vue.js ou vos plugins :

```bash
# 1. Recompiler le projet web
npm run build

# 2. Synchroniser les fichiers compilés et plugins vers Android
npx cap sync android

# 3. Ouvrir le projet dans Android Studio
npx cap open android
```

> **Alternative si `npx cap open android` échoue :**  
> Ouvrez **Android Studio** depuis votre menu d'applications, cliquez sur **Open**, puis sélectionnez directement le dossier `android/` situé à la racine de votre projet.

---

## 4. Générer l'APK dans Android Studio

1. Attendez que la synchronisation **Gradle** se termine (barre de progression en bas d'Android Studio).
2. **Pour un APK de test (Debug) :**
   - Menu **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**
   - Cliquez sur **locate** dans la notification pour trouver `app-debug.apk` (dans `android/app/build/outputs/apk/debug/`).
3. **Pour un APK signé de production (Release) :**
   - Menu **Build** > **Generate Signed Bundle / APK**
   - Sélectionnez **APK**, renseignez ou créez votre **Keystore** (mot de passe, alias), puis choisissez la variante **release**.

---

## 5. Bonus : Compiler pour iOS (`.ipa`)

> **Prérequis obligatoire :** Un Mac avec **macOS**, **Xcode** et **CocoaPods**.

```bash
npm run build
npm install @capacitor/ios
npx cap add ios
npx cap sync ios
npx cap open ios
```
Dans Xcode : sélectionnez votre **Team** dans **Signing & Capabilities**, choisissez **Any iOS Device (arm64)**, puis cliquez sur **Product > Archive** > **Distribute App** pour exporter le `.ipa`.