# لوحة متابعة مكتبة اقرأ معي · Tableau de bord de la bibliothèque Iqraa Ma3i

---

## بالعربية

### ما هذا؟
لوحة متابعة من 7 صفحات (الملخص، الرصيد، الاستخدام، الإعارات عبر الزمن، الرفوف، الفهرس، الجودة). تعمل في أي متصفح، على الحاسوب والهاتف، ولا تحتاج إلى الإنترنت بعد تحميلها.

### ما تحتاجه مرة واحدة فقط
1. تثبيت **Python 3** (من python.org)، مع المكتبة pandas: افتح نافذة الأوامر واكتب
   `pip install pandas`

### تحديث اللوحة بعد تعديل الفهرس (books.csv)
1. افتح ملف الفهرس الجديد **دون حفظه في Excel** (Excel يغيّر أرقام التصنيف: 840.10 تصبح 840.1). إن عدّلته في جدول بيانات، احفظه بصيغة CSV مع جعل عمود book_id «نصا».
2. ضع الملف الجديد مكان الملف القديم: `data/books.csv` (بالاسم نفسه).
3. افتح نافذة الأوامر داخل هذا المجلد، واكتب:
   `python prep.py data site/data`
4. انتظر حتى تظهر الأرقام في النافذة (بضع ثوان). تم تحديث كل الجداول داخل `site/data`.
5. انشر المجلد `site` من جديد (انظر الفقرة التالية)، أو افتحه محليا لمراجعته.

لا داعي لتغيير أي سطر من الشيفرة: كل الأرقام والعناوين تُحسب من الجداول.

### فتح اللوحة على الحاسوب
1. افتح نافذة الأوامر داخل المجلد `site`.
2. اكتب: `python -m http.server 8000`
3. افتح المتصفح على العنوان: http://localhost:8000

(فتح الملف index.html مباشرة بالنقر المزدوج لا يعمل: المتصفح يمنع قراءة الجداول.)

### النشر على الإنترنت (GitHub Pages)
1. ارفع محتوى المجلد `site` إلى مستودع على GitHub.
2. في المستودع: Settings ← Pages ← Branch: main، المجلد / (root) ← Save.
3. بعد دقيقة، اللوحة متاحة على العنوان الذي يعرضه GitHub. جرّبه في نافذة خاصة.
4. عند كل تحديث: انسخ المجلد `site/data` الجديد إلى المستودع وارفعه.

### الشعار
ضع شعار المكتبة في `site/img/logo.png` (من https://iqraama3i.org/logo.png). إن لم يوجد، تحاول اللوحة تحميله من موقع المكتبة، ثم تكتب «اقرأ معي».

---

## En français

### Ce que c'est
Un tableau de bord de 7 pages, en arabe et de droite à gauche. C'est un site statique (React + D3), tout en local : aucune bibliothèque n'est chargée depuis Internet. Il se lit sur ordinateur et sur téléphone (360 px).

### Le dossier
```
prep.py              le script qui fabrique les tables (fourni par le TP, non modifié)
data/                les fichiers bruts de la bibliothèque (on remplace books.csv ici)
site/                le tableau de bord, à publier tel quel
  index.html         la page (dir="rtl", lang="ar")
  style.css          la charte Iqraa Ma3i
  js/app.js          le composant parent : il tient l'état (page, famille, categorie, langue, saisie, survol)
  js/pages.js        les 7 pages ; elles lisent l'état et ne se parlent jamais
  js/graphiques.js   les graphiques réutilisables (barres, colonnes, sparkline)
  js/outils.js       chargement des tables, formats de nombres, normaliser() (copie de prep.py)
  lib/               React 18, D3 7, htm (fichiers locaux)
  fonts/             IBM Plex Sans Arabic (licence OFL)
  data/              les 17 tables produites par prep.py
```

### Mettre à jour après un nouveau books.csv
1. Ne pas ouvrir `books.csv` dans un tableur qui convertit les nombres : `840.10` deviendrait `840.1`.
2. Remplacer `data/books.csv` par le nouveau fichier, sous le même nom.
3. Dans ce dossier, lancer : `python prep.py data site/data`
4. Rafraîchir le tableau de bord. Pour la version en ligne, publier à nouveau `site/data`.

Aucune retouche de code n'est nécessaire, car **tous les chiffres et les titres-phrases sont calculés à partir des tables**. C'est vérifié : avec 200 lignes supprimées au hasard dans `books.csv`, la chaîne passe sans erreur et tout suit (3 847 exemplaires, 137 fiches à vérifier, 37 séries incomplètes).

### Ouvrir en local
Dans `site/`, lancez `python -m http.server 8000`, puis ouvrez http://localhost:8000. Un double-clic sur `index.html` ne fonctionne pas, car le navigateur bloque la lecture des CSV.

### Publier (GitHub Pages)
Mettez le contenu de `site/` dans un dépôt GitHub, puis : Settings › Pages › Branch `main`, dossier `/ (root)`. Vérifiez ensuite le lien en fenêtre privée.

### Choix techniques à connaître (oral)
- **Tout est lu en texte**, puis seules les colonnes numériques connues sont converties (`outils.js`, `NUM`). On n'utilise pas `d3.autoType`, qui transformerait les cotes en nombres.
- **Recherche tolérante** : `normaliser()` est réécrite en JavaScript (mêmes règles que `prep.py`). Elle est testée au chargement sur 6 cas, avec le résultat dans la console. Chaque mot tapé doit apparaître dans la colonne `recherche`, dans n'importe quel ordre : `كريستى اجاثا` trouve `أجاثا كريستي`. Une cote (`810.12`) est cherchée exactement.
- **Droite à gauche** : les libellés sont à droite et les barres partent de la droite. Les axes du temps vont de droite à gauche (janvier 2024 à droite), tout comme l'axe des durées (0 jour à droite).
- **Nombres** : les milliers sont séparés par une espace fine insécable (U+202F), qui ne coupe pas le nombre dans un texte arabe. La virgule est le séparateur décimal partout. Les pourcentages sont isolés (U+2066…U+2069).
- **Couleurs** : bleu pétrole pour la réponse, bleu clair pour le contexte, et le rouge `#b91c1c` seulement pour le mois incomplet, les fiches à vérifier et les volumes manquants. Les familles gardent leur couleur partout et ont toujours une étiquette texte.

**الرابط · Lien** : https://fatma22035.github.io/iqraa-dashboard/
