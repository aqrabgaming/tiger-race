/*
 * اللغات: العربية / Türkçe / English / Français
 * - ترجمة واجهة اللعبة ولوحة التحكم ورسائل السيرفر
 * - أسماء الدول بكل اللغات + التعرّف على اسم الدولة بأي لغة بالتعليقات (حتى إيموجي العلم 🇹🇷)
 * يستعمله المتصفح والسيرفر (Node).
 */
(function (root) {
  const LANGS = { ar: { name: 'العربية', dir: 'rtl' }, tr: { name: 'Türkçe', dir: 'ltr' }, en: { name: 'English', dir: 'ltr' }, fr: { name: 'Français', dir: 'ltr' } };

  // [عربي, تركي, إنكليزي, فرنسي] — النص العربي هو المفتاح
  const S = [
    // ---------- لوحة التحكم ----------
    ['🐯 لوحة تحكم سباق النمور', '🐯 Kaplan Yarışı Kontrol Paneli', '🐯 Tiger Race Control Panel', '🐯 Panneau de contrôle — Course des tigres'],
    ['🐯 سباق النمور — لوحة التحكم', '🐯 Kaplan Yarışı — Kontrol Paneli', '🐯 Tiger Race — Control Panel', '🐯 Course des tigres — Panneau de contrôle'],
    ['غير متصل', 'Bağlı değil', 'Not connected', 'Non connecté'],
    ['💾 حفظ الإعدادات', '💾 Ayarları kaydet', '💾 Save settings', '💾 Enregistrer'],
    ['✓ تم الحفظ', '✓ Kaydedildi', '✓ Saved', '✓ Enregistré'],
    ['✓ تم حفظ كل الإعدادات', '✓ Tüm ayarlar kaydedildi', '✓ All settings saved', '✓ Tous les réglages sont enregistrés'],
    ['⚠️ فشل الحفظ — تأكد إن البرنامج شغال', '⚠️ Kaydedilemedi — programın açık olduğundan emin ol', '⚠️ Save failed — make sure the program is running', '⚠️ Échec de l’enregistrement — vérifie que le programme tourne'],
    ['🖥️ فتح واجهة اللعبة', '🖥️ Oyun ekranını aç', '🖥️ Open game screen', '🖥️ Ouvrir l’écran du jeu'],
    ['📋 نسخ رابط الواجهة', '📋 Ekran bağlantısını kopyala', '📋 Copy screen link', '📋 Copier le lien de l’écran'],
    ['🔊 صوت الأغاني', '🔊 Şarkı sesi', '🔊 Song volume', '🔊 Volume des chansons'],
    ['⏹️ إيقاف الأغاني', '⏹️ Şarkıları durdur', '⏹️ Stop songs', '⏹️ Arrêter les chansons'],
    ['🌐 اللغة', '🌐 Dil', '🌐 Language', '🌐 Langue'],
    ['📡 الاتصال بلايف تيك توك', '📡 TikTok canlı yayınına bağlan', '📡 Connect to TikTok LIVE', '📡 Connexion au LIVE TikTok'],
    ['اسم الحساب بدون @ (مثال: esat.inal)', 'Kullanıcı adı, @ olmadan (örnek: esat.inal)', 'Username without @ (e.g. esat.inal)', 'Nom d’utilisateur sans @ (ex : esat.inal)'],
    ['🔌 اتصال', '🔌 Bağlan', '🔌 Connect', '🔌 Connecter'],
    ['⏹️ قطع الاتصال', '⏹️ Bağlantıyı kes', '⏹️ Disconnect', '⏹️ Déconnecter'],
    ['إعادة الاتصال تلقائياً', 'Otomatik yeniden bağlan', 'Auto reconnect', 'Reconnexion automatique'],
    ['مشاهد الآن', 'izleyici', 'viewers now', 'spectateurs'],
    ['لايك', 'beğeni', 'likes', 'j’aime'],
    ['هدية', 'hediye', 'gifts', 'cadeaux'],
    ['تعليق', 'yorum', 'comments', 'commentaires'],
    ['مدة الاتصال', 'bağlantı süresi', 'connected for', 'durée de connexion'],
    ['إعدادات متقدمة', 'Gelişmiş ayarlar', 'Advanced settings', 'Réglages avancés'],
    ['Sign API Key (اختياري — من eulerstream.com إذا صار رفض بالاتصال)', 'Sign API Key (isteğe bağlı — bağlantı reddedilirse eulerstream.com’dan)', 'Sign API Key (optional — from eulerstream.com if connections get rejected)', 'Sign API Key (facultatif — sur eulerstream.com si la connexion est refusée)'],
    ['⚠️ مكتبة الاتصال بتيك توك غير مثبتة. أغلق البرنامج وشغّل', '⚠️ TikTok bağlantı kütüphanesi kurulu değil. Programı kapatıp oyun klasöründe şunu çalıştır:', '⚠️ The TikTok connection library is not installed. Close the program and run', '⚠️ La bibliothèque de connexion TikTok n’est pas installée. Ferme le programme et lance'],
    ['بمجلد اللعبة (أو شغّل ملف start من جديد).', '(veya start dosyasını yeniden çalıştır).', 'in the game folder (or run the start file again).', 'dans le dossier du jeu (ou relance le fichier start).'],
    ['📐 الأحجام والسرعة', '📐 Boyutlar ve hız', '📐 Sizes & speed', '📐 Tailles et vitesse'],
    ['التغيير بيبين فوراً بالمعاينة', 'Değişiklik önizlemede hemen görünür', 'Changes show instantly in the preview', 'Les changements s’affichent tout de suite dans l’aperçu'],
    ['🏷️ حجم بطاقات الدول (الرقم والعلم والاسم والنقاط)', '🏷️ Ülke kartlarının boyutu (sıra, bayrak, isim, puan)', '🏷️ Country card size (rank, flag, name, points)', '🏷️ Taille des cartes pays (rang, drapeau, nom, points)'],
    ['🚩 حجم الأعلام اللي خلف النمر (0 = إخفاء)', '🚩 Kaplanın arkasındaki bayrakların boyutu (0 = gizle)', '🚩 Size of the flags behind the tiger (0 = hide)', '🚩 Taille des drapeaux derrière le tigre (0 = masquer)'],
    ['🐅 حجم النمر', '🐅 Kaplan boyutu', '🐅 Tiger size', '🐅 Taille du tigre'],
    ['⚡ سرعة ركض النمر', '⚡ Kaplanın koşu hızı', '⚡ Tiger running speed', '⚡ Vitesse de course du tigre'],
    ['🌍 الدول والهدايا والأغاني', '🌍 Ülkeler, hediyeler ve şarkılar', '🌍 Countries, gifts & songs', '🌍 Pays, cadeaux et chansons'],
    ['كل دولة: علم + هدية مخصصة + أغنية + كلمات التعليق', 'Her ülke: bayrak + özel hediye + şarkı + yorum kelimeleri', 'Each country: flag + its own gift + song + comment words', 'Chaque pays : drapeau + cadeau dédié + chanson + mots de commentaire'],
    ['➕ إضافة دولة', '➕ Ülke ekle', '➕ Add country', '➕ Ajouter un pays'],
    ['🔄 جولة جديدة (تصفير النقاط)', '🔄 Yeni tur (puanları sıfırla)', '🔄 New round (reset points)', '🔄 Nouvelle manche (remise à zéro)'],
    ['اسم الدولة', 'Ülke adı', 'Country name', 'Nom du pays'],
    ['كلمات التعليق (افصل بفاصلة)', 'Yorum kelimeleri (virgülle ayır)', 'Comment words (comma separated)', 'Mots de commentaire (séparés par des virgules)'],
    ['🌐 بيتعرّف على اسم الدولة بأي لغة تلقائياً', '🌐 Ülke adını her dilde otomatik tanır', '🌐 Recognises the country name in any language automatically', '🌐 Reconnaît automatiquement le nom du pays dans toutes les langues'],
    ['العلم', 'Bayrak', 'Flag', 'Drapeau'],
    ['علم جاهز', 'Hazır bayrak', 'Built-in flag', 'Drapeau intégré'],
    ['رمز دولة (مثل sa, eg, de)', 'Ülke kodu (sa, eg, de gibi)', 'Country code (like sa, eg, de)', 'Code pays (ex. sa, eg, de)'],
    ['صورة علم من جهازي', 'Bilgisayarımdan bayrak resmi', 'Flag image from my computer', 'Image de drapeau depuis mon ordinateur'],
    ['اختر العلم', 'Bayrak seç', 'Choose flag', 'Choisir le drapeau'],
    ['رمز الدولة (حرفين)', 'Ülke kodu (2 harf)', 'Country code (2 letters)', 'Code pays (2 lettres)'],
    ['صورة العلم', 'Bayrak resmi', 'Flag image', 'Image du drapeau'],
    ['📁 رفع', '📁 Yükle', '📁 Upload', '📁 Importer'],
    ['الهدية المخصصة', 'Özel hediye', 'Country gift', 'Cadeau du pays'],
    ['اختر هدية', 'Hediye seç', 'Choose a gift', 'Choisir un cadeau'],
    ['أغنية الدولة', 'Ülke şarkısı', 'Country song', 'Chanson du pays'],
    ['🎵 رفع أغنية', '🎵 Şarkı yükle', '🎵 Upload song', '🎵 Importer une chanson'],
    ['أغنية', 'şarkı', 'song', 'chanson'],
    ['لا توجد', 'yok', 'none', 'aucune'],
    ['🗑 حذف', '🗑 Sil', '🗑 Delete', '🗑 Supprimer'],
    ['حذف {name}؟', '{name} silinsin mi?', 'Delete {name}?', 'Supprimer {name} ?'],
    ['دولة جديدة', 'Yeni ülke', 'New country', 'Nouveau pays'],
    ['🎮 إعدادات اللعبة والنقاط', '🎮 Oyun ve puan ayarları', '🎮 Game & points settings', '🎮 Réglages du jeu et des points'],
    ['عنوان اللعبة', 'Oyun başlığı', 'Game title', 'Titre du jeu'],
    ['النص أسفل السباق', 'Yarışın altındaki yazı', 'Text under the race', 'Texte sous la course'],
    ['(فاضي = حسب اللغة)', '(boş = dile göre)', '(empty = by language)', '(vide = selon la langue)'],
    ['نوع السباق', 'Yarış türü', 'Race type', 'Type de course'],
    ['يفوز أول من يصل للهدف', 'Hedefe ilk ulaşan kazanır', 'First to reach the target wins', 'Le premier à atteindre l’objectif gagne'],
    ['سباق مفتوح بلا نهاية', 'Sonsuz açık yarış', 'Endless open race', 'Course ouverte sans fin'],
    ['نقاط الفوز (الهدف)', 'Kazanma puanı (hedef)', 'Winning points (target)', 'Points pour gagner (objectif)'],
    ['نقاط لكل ماسة 💎 من الهدية', 'Hediyedeki her elmas 💎 için puan', 'Points per diamond 💎 of the gift', 'Points par diamant 💎 du cadeau'],
    ['نقاط لكل ماسة 💎 من أي هدية', 'Her hediyedeki elmas başına puan 💎', 'Points per diamond 💎 of any gift', 'Points par diamant 💎 de tout cadeau'],
    ['✅ شغالة: أغنية {c}', '✅ Çalıyor: {c} şarkısı', '✅ Playing: {c} song', '✅ En cours : chanson {c}'],
    ['⏳ عم تبلّش أغنية {c}', '⏳ {c} şarkısı başlıyor', '⏳ Starting {c} song', '⏳ Démarrage de la chanson {c}'],
    ['🔕 الأغاني مطفية (من إعدادات الأغاني)', '🔕 Şarkılar kapalı (şarkı ayarları)', '🔕 Songs are off (song settings)', '🔕 Chansons désactivées (réglages)'],
    ['⏹️ موقفة بزر الإيقاف — بترجع مع أول تقدّم', '⏹️ Durdurma tuşuyla durdu — ilk ilerlemede geri gelir', '⏹️ Stopped with the stop button — resumes on the next advance', '⏹️ Arrêtée — reprend à la prochaine avancée'],
    ['⚠️ ما في أغاني مرفوعة — ارفع أغنية لكل دولة', '⚠️ Yüklü şarkı yok — her ülkeye bir şarkı yükle', '⚠️ No songs uploaded — upload a song for each country', '⚠️ Aucune chanson — ajoutez une chanson par pays'],
    ['⏳ بانتظار أول نقاط — الأغنية بتشتغل مع أول تقدّم', '⏳ İlk puan bekleniyor — şarkı ilk ilerlemede başlar', '⏳ Waiting for the first points — the song starts on the first advance', '⏳ En attente des premiers points — la chanson démarre à la première avancée'],
    ['⚠️ الدول اللي عندها نقاط ما إلها أغنية', '⚠️ Puanı olan ülkelerin şarkısı yok', '⚠️ The countries with points have no song', '⚠️ Les pays qui ont des points n’ont pas de chanson'],
    ['🏆 الفائز ما إله أغنية', '🏆 Kazananın şarkısı yok', '🏆 The winner has no song', '🏆 Le gagnant n’a pas de chanson'],
    ['🚫 الصوت ممنوع — اضغط مرة على نافذة اللعبة', '🚫 Ses engellendi — oyun penceresine bir kez tıkla', '🚫 Sound blocked — click the game window once', '🚫 Son bloqué — cliquez une fois sur la fenêtre du jeu'],
    ['❌ ملف أغنية {c} تالف — ارفع mp3 تاني', '❌ {c} şarkı dosyası bozuk — başka bir mp3 yükle', '❌ {c} song file is broken — upload another mp3', '❌ Fichier de la chanson {c} invalide — ajoutez un autre mp3'],
    ['🔇 الصوت 0% أو مكتوم — ارفعه من شريط الصوت', '🔇 Ses %0 veya kapalı — ses çubuğundan aç', '🔇 Volume is 0% or muted — raise it with the volume bar', '🔇 Volume à 0 % ou coupé — montez-le'],
    ['⚠️ نافذة اللعبة مو مفتوحة — الأغاني بتشتغل منها', '⚠️ Oyun penceresi açık değil — şarkılar oradan çalar', '⚠️ The game window is not open — songs play from it', '⚠️ La fenêtre du jeu n’est pas ouverte — les chansons y sont jouées'],
    ['فشل رفع الملف', 'Dosya yüklenemedi', 'Upload failed', 'Échec du téléversement'],
    ['الهدايا غير المخصصة', 'Diğer hediyeler', 'Other gifts', 'Autres cadeaux'],
    ['تُحسب لفريق المشاهد', 'İzleyicinin takımına sayılır', 'Count for the viewer’s team', 'Comptent pour l’équipe du spectateur'],
    ['تجاهلها', 'Yok say', 'Ignore them', 'Les ignorer'],
    ['نقاط لكل لايك ❤️ (لفريق المشاهد)', 'Her beğeni ❤️ için puan (izleyicinin takımına)', 'Points per like ❤️ (viewer’s team)', 'Points par j’aime ❤️ (équipe du spectateur)'],
    ['نقاط كتابة اسم الدولة 💬', 'Ülke adını yazma puanı 💬', 'Points for writing the country name 💬', 'Points pour écrire le nom du pays 💬'],
    ['جولة جديدة تلقائياً بعد الفوز (ثانية، 0 = يدوي)', 'Kazanınca otomatik yeni tur (saniye, 0 = elle)', 'Auto new round after a win (seconds, 0 = manual)', 'Nouvelle manche auto après une victoire (secondes, 0 = manuel)'],
    ['إظهار أسماء الدول أسفل السباق', 'Ülke adlarını yarışın altında göster', 'Show country names under the race', 'Afficher les noms des pays sous la course'],
    ['💡 اللاعب ينضم لفريق دولته لما يكتب اسمها بالتعليقات (بأي لغة). بعدها أي هدية بيبعتها وكل لايكاته بتنحسب لدولته.', '💡 Oyuncu, ülkesinin adını yorumlara (herhangi bir dilde) yazınca o takıma katılır. Sonra gönderdiği her hediye ve tüm beğenileri ülkesine sayılır.', '💡 A player joins their country’s team by writing its name in the comments (any language). After that, every gift they send and all their likes count for their country.', '💡 Un joueur rejoint l’équipe de son pays en écrivant son nom dans les commentaires (dans n’importe quelle langue). Ensuite, chaque cadeau envoyé et tous ses j’aime comptent pour son pays.'],
    ['💡 المشاهد ينضم لفريق دولته عندما يكتب اسمها بالتعليقات أو يرسل هديتها. بعدها لايكاته وهداياه الأخرى تدفع نمر دولته.', '💡 İzleyici ülkesinin adını yorumlara yazınca veya hediyesini gönderince o takıma katılır. Sonra beğenileri ve diğer hediyeleri ülkesinin kaplanını ilerletir.', '💡 A viewer joins their country’s team by writing its name in the comments or sending its gift. After that, their likes and other gifts push their country’s tiger.', '💡 Un spectateur rejoint l’équipe de son pays en écrivant son nom dans les commentaires ou en envoyant son cadeau. Ensuite, ses j’aime et ses autres cadeaux font avancer le tigre de son pays.'],
    ['🎵 الأغاني', '🎵 Şarkılar', '🎵 Songs', '🎵 Chansons'],
    ['متى تشتغل الأغنية', 'Şarkı ne zaman çalsın', 'When the song plays', 'Quand la chanson joue'],
    ['أغنية الدولة اللي تقدّمت', 'İlerleyen ülkenin şarkısı', 'Song of the country that moved ahead', 'Chanson du pays qui avance'],
    ['أغنية الدولة المتصدرة', 'Lider ülkenin şarkısı', 'Song of the leading country', 'Chanson du pays en tête'],
    ['بدون أغاني', 'Şarkı yok', 'No songs', 'Pas de chansons'],
    ['الصوت يطلع من', 'Ses nereden çıksın', 'Sound plays from', 'Le son sort de'],
    ['واجهة اللعبة (OBS / البث)', 'Oyun ekranı (OBS / yayın)', 'Game screen (OBS / stream)', 'Écran du jeu (OBS / live)'],
    ['لوحة التحكم هذه', 'Bu kontrol paneli', 'This control panel', 'Ce panneau de contrôle'],
    ['مدة الأغنية بعد آخر تقدّم (ثانية)', 'Son ilerlemeden sonra şarkı süresi (saniye)', 'Song length after the last boost (seconds)', 'Durée de la chanson après la dernière avancée (secondes)'],
    ['(0 = بتضل شغالة لحد ما دولة تانية تتقدّم)', '(0 = başka bir ülke öne geçene kadar çalar)', '(0 = keeps playing until another country moves ahead)', '(0 = continue jusqu’à ce qu’un autre pays avance)'],
    ['مستوى الصوت', 'Ses seviyesi', 'Volume', 'Volume'],
    ['تشغيل أغنية الفائز', 'Kazananın şarkısını çal', 'Play the winner’s song', 'Jouer la chanson du gagnant'],
    ['🐅 شكل النمر', '🐅 Kaplanın görünümü', '🐅 Tiger look', '🐅 Apparence du tigre'],
    ['النوع', 'Tür', 'Type', 'Type'],
    ['نمر مرسوم متحرك (جاهز)', 'Çizilmiş hareketli kaplan (hazır)', 'Drawn animated tiger (built-in)', 'Tigre dessiné animé (intégré)'],
    ['صورة نمر حقيقي (PNG / GIF / شريط إطارات)', 'Gerçek kaplan resmi (PNG / GIF / kare şeridi)', 'Real tiger image (PNG / GIF / sprite sheet)', 'Image de vrai tigre (PNG / GIF / planche)'],
    ['فيديو نمر حقيقي (MP4 / WebM)', 'Gerçek kaplan videosu (MP4 / WebM)', 'Real tiger video (MP4 / WebM)', 'Vidéo de vrai tigre (MP4 / WebM)'],
    ['ملف النمر الحقيقي', 'Gerçek kaplan dosyası', 'Real tiger file', 'Fichier du vrai tigre'],
    ['📁 رفع ملف', '📁 Dosya yükle', '📁 Upload file', '📁 Importer un fichier'],
    ['خلفية الفيديو', 'Video arka planı', 'Video background', 'Fond de la vidéo'],
    ['شفافة أصلاً (بدون إزالة)', 'Zaten şeffaf (kaldırma yok)', 'Already transparent (no removal)', 'Déjà transparent (aucune suppression)'],
    ['شاشة خضراء — إزالتها تلقائياً', 'Yeşil ekran — otomatik kaldır', 'Green screen — remove automatically', 'Fond vert — suppression automatique'],
    ['شاشة زرقاء — إزالتها تلقائياً', 'Mavi ekran — otomatik kaldır', 'Blue screen — remove automatically', 'Fond bleu — suppression automatique'],
    ['اقلب الاتجاه (إذا النمر بالملف بيركض لليسار)', 'Yönü çevir (dosyadaki kaplan sola koşuyorsa)', 'Flip direction (if the tiger in the file runs left)', 'Inverser le sens (si le tigre du fichier court vers la gauche)'],
    ['بداية الأرجل بالصورة (لصورة مرفوعة)', 'Resimde bacakların başladığı yer (yüklenen resim)', 'Where the legs start (uploaded image)', 'Début des pattes (image importée)'],
    ['الحد بين الأرجل الخلفية والأمامية', 'Arka ve ön bacaklar arasındaki sınır', 'Border between back and front legs', 'Limite entre pattes arrière et avant'],
    ['قوة حركة الأرجل', 'Bacak hareketinin gücü', 'Leg movement strength', 'Amplitude des pattes'],
    ['🐅 رجوع للنمر الحقيقي الافتراضي', '🐅 Varsayılan gerçek kaplana dön', '🐅 Back to the default real tiger', '🐅 Revenir au vrai tigre par défaut'],
    ['عدد الإطارات (لشريط إطارات PNG فقط)', 'Kare sayısı (yalnızca PNG kare şeridi)', 'Frame count (PNG sprite sheet only)', 'Nombre d’images (planche PNG uniquement)'],
    ['سرعة الإطارات', 'Kare hızı', 'Frame speed', 'Vitesse des images'],
    ['وضوح العلم على الجسم', 'Bayrağın gövdede belirginliği', 'Flag strength on the body', 'Intensité du drapeau sur le corps'],
    ['خطوط النمر فوق العلم (للنمر المرسوم)', 'Bayrağın üstünde kaplan çizgileri (çizilmiş kaplan)', 'Tiger stripes over the flag (drawn tiger)', 'Rayures du tigre sur le drapeau (tigre dessiné)'],
    ['لنمر حقيقي 100%:', '%100 gerçek kaplan için:', 'For a 100% real tiger:', 'Pour un tigre 100 % réel :'],
    ['نزّل فيديو مجاني لنمر يركض على شاشة خضراء (ابحث في Pixabay أو YouTube عن', 'yeşil ekranda koşan bir kaplanın ücretsiz videosunu indir (Pixabay veya YouTube’da ara:', 'download a free video of a tiger running on a green screen (search Pixabay or YouTube for', 'télécharge une vidéo gratuite d’un tigre qui court sur fond vert (cherche sur Pixabay ou YouTube'],
    [')، ارفعه هون واختار "شاشة خضراء". أو استعمل صورة GIF لنمر يركض بخلفية شفافة. اللعبة بتشيل الخلفية وبتلوّن النمر بعلم كل دولة تلقائياً.', '), buraya yükle ve "Yeşil ekran"ı seç. Ya da şeffaf arka planlı koşan kaplan GIF’i kullan. Oyun arka planı kaldırır ve kaplanı her ülkenin bayrağıyla otomatik boyar.', '), upload it here and choose "Green screen". Or use a GIF of a running tiger with a transparent background. The game removes the background and colours the tiger with each country’s flag automatically.', '), importe-la ici et choisis « Fond vert ». Ou utilise un GIF de tigre qui court sur fond transparent. Le jeu retire le fond et colore le tigre avec le drapeau de chaque pays automatiquement.'],
    ['🧰 أدوات', '🧰 Araçlar', '🧰 Tools', '🧰 Outils'],
    ['⬇️ تصدير الإعدادات', '⬇️ Ayarları dışa aktar', '⬇️ Export settings', '⬇️ Exporter les réglages'],
    ['⬆️ استيراد إعدادات', '⬆️ Ayarları içe aktar', '⬆️ Import settings', '⬆️ Importer des réglages'],
    ['♻️ استرجاع الإعدادات الافتراضية', '♻️ Varsayılan ayarlara dön', '♻️ Restore default settings', '♻️ Rétablir les réglages par défaut'],
    ['رابط واجهة اللعبة للبث:', 'Yayın için oyun ekranı bağlantısı:', 'Game screen link for the stream:', 'Lien de l’écran du jeu pour le live :'],
    ['— أضفه في OBS كـ', '— OBS’ye şu şekilde ekle:', '— add it in OBS as a', '— ajoute-le dans OBS comme'],
    ['بمقاس 1080×1920 وفعّل خيار', '1080×1920 boyutunda ve şu seçeneği aç:', 'sized 1080×1920 and turn on', 'en 1080×1920 et active'],
    ['. للخلفية الشفافة أضف', '. Şeffaf arka plan için bağlantıya ekle:', '. For a transparent background add', '. Pour un fond transparent ajoute'],
    ['للرابط.', '', 'to the link.', 'au lien.'],
    ['👀 معاينة مباشرة', '👀 Canlı önizleme', '👀 Live preview', '👀 Aperçu en direct'],
    ['🎲 تجربة عشوائية', '🎲 Rastgele deneme', '🎲 Random test', '🎲 Test aléatoire'],
    ['📜 سجل الأحداث', '📜 Olay kaydı', '📜 Event log', '📜 Journal des événements'],
    ['تعليقات', 'Yorumlar', 'Comments', 'Commentaires'],
    ['دخول', 'Girişler', 'Joins', 'Arrivées'],
    ['🎁 اختر الهدية', '🎁 Hediye seç', '🎁 Choose the gift', '🎁 Choisir le cadeau'],
    ['ابحث باسم الهدية…', 'Hediye adıyla ara…', 'Search by gift name…', 'Rechercher un cadeau…'],
    ['أو اكتب اسم الهدية يدوياً (بالإنجليزي مثل Rose)', 'veya hediye adını elle yaz (İngilizce, ör. Rose)', 'or type the gift name (in English, e.g. Rose)', 'ou tape le nom du cadeau (en anglais, ex. Rose)'],
    ['اعتماد', 'Onayla', 'Apply', 'Valider'],
    ['{n} هدية', '{n} hediye', '{n} gifts', '{n} cadeaux'],
    ['الهدايا بتنضاف للقائمة تلقائياً لما توصل باللايف — أو اكتب الاسم يدوياً', 'Hediyeler canlı yayında geldikçe listeye otomatik eklenir — veya adı elle yaz', 'Gifts are added to this list automatically as they arrive in the LIVE — or type the name', 'Les cadeaux s’ajoutent automatiquement quand ils arrivent dans le live — ou tape le nom'],
    ['القائمة فارغة — اتصل بلايف مرة وحدة لتحميل هدايا تيك توك، أو اكتب الاسم يدوياً', 'Liste boş — TikTok hediyelerini yüklemek için bir kez canlı yayına bağlan veya adı elle yaz', 'The list is empty — connect to a LIVE once to load TikTok gifts, or type the name', 'La liste est vide — connecte-toi une fois à un LIVE pour charger les cadeaux TikTok, ou tape le nom'],
    ['🔴 LIVE متصل', '🔴 CANLI bağlı', '🔴 LIVE connected', '🔴 LIVE connecté'],
    ['جاري الاتصال…', 'Bağlanıyor…', 'Connecting…', 'Connexion…'],
    ['إعادة الاتصال…', 'Yeniden bağlanıyor…', 'Reconnecting…', 'Reconnexion…'],
    ['خطأ بالاتصال', 'Bağlantı hatası', 'Connection error', 'Erreur de connexion'],
    ['انتهى البث', 'Yayın bitti', 'Stream ended', 'Live terminé'],
    ['تجربة', 'Deneme', 'Test', 'Test'],
    ['لوحة التحكم', 'Kontrol paneli', 'Control panel', 'Panneau'],
    ['تم نسخ رابط الواجهة:\n', 'Ekran bağlantısı kopyalandı:\n', 'Screen link copied:\n', 'Lien de l’écran copié :\n'],
    ['ملف غير صالح', 'Geçersiz dosya', 'Invalid file', 'Fichier invalide'],
    ['رجوع كل الإعدادات للوضع الافتراضي؟', 'Tüm ayarlar varsayılana dönsün mü?', 'Reset all settings to default?', 'Rétablir tous les réglages par défaut ?'],
    ['⚠️ السيرفر متوقف', '⚠️ Sunucu kapalı', '⚠️ Server stopped', '⚠️ Serveur arrêté'],
    // ---------- رسائل السيرفر ----------
    ['فاز {name} بالسباق!', '{name} yarışı kazandı!', '{name} won the race!', '{name} a gagné la course !'],
    ['بدأت الجولة {n}', '{n}. tur başladı', 'Round {n} started', 'La manche {n} commence'],
    ['{user} أرسل {gift} ×{count} ← {team} +{pts}', '{user} {gift} ×{count} gönderdi → {team} +{pts}', '{user} sent {gift} ×{count} → {team} +{pts}', '{user} a envoyé {gift} ×{count} → {team} +{pts}'],
    ['{user} أرسل {gift} ×{count} (بدون فريق — لازم يكتب اسم دولته)', '{user} {gift} ×{count} gönderdi (takımsız — önce ülkesinin adını yazmalı)', '{user} sent {gift} ×{count} (no team — must write their country first)', '{user} a envoyé {gift} ×{count} (sans équipe — doit d’abord écrire son pays)'],
    ['{user} انضم لفريق {team}', '{user} {team} takımına katıldı', '{user} joined team {team}', '{user} a rejoint l’équipe {team}'],
    ['{user} ❤️×{n} ← {team}', '{user} ❤️×{n} → {team}', '{user} ❤️×{n} → {team}', '{user} ❤️×{n} → {team}'],
    ['{user} ❤️×{n} (بدون فريق — لازم يكتب اسم دولته)', '{user} ❤️×{n} (takımsız — önce ülkesinin adını yazmalı)', '{user} ❤️×{n} (no team — must write their country first)', '{user} ❤️×{n} (sans équipe — doit d’abord écrire son pays)'],
    ['لايكات', 'Beğeniler', 'Likes', 'J’aime'],
    ['{user} دخل البث', '{user} yayına katıldı', '{user} joined the LIVE', '{user} est arrivé dans le live'],
    ['انتهى البث المباشر', 'Canlı yayın sona erdi', 'The LIVE has ended', 'Le live est terminé'],
    ['انقطع الاتصال — جاري إعادة المحاولة…', 'Bağlantı koptu — yeniden deneniyor…', 'Connection lost — retrying…', 'Connexion perdue — nouvelle tentative…'],
    ['الحساب ليس في بث مباشر الآن — افتح اللايف ثم اضغط اتصال', 'Hesap şu an canlı yayında değil — yayını aç, sonra Bağlan’a bas', 'The account is not live right now — start the LIVE, then press Connect', 'Le compte n’est pas en live — lance le live puis appuie sur Connecter'],
    ['ما قدرت لاقي اللايف — تأكد إن البث شغال هلق واسم المستخدم صحيح', 'Canlı yayın bulunamadı — yayının şu an açık ve kullanıcı adının doğru olduğundan emin ol', 'Couldn’t find the LIVE — make sure you are live right now and the username is correct', 'Live introuvable — vérifie que tu es en live maintenant et que le nom d’utilisateur est correct'],
    ['اسم المستخدم غير صحيح', 'Kullanıcı adı hatalı', 'Wrong username', 'Nom d’utilisateur incorrect'],
    ['تم رفض الطلب مؤقتاً (حد الاستخدام) — جرّب بعد دقيقة أو أضف Sign API Key', 'İstek geçici olarak reddedildi (kullanım sınırı) — bir dakika sonra dene veya Sign API Key ekle', 'Request temporarily refused (rate limit) — try again in a minute or add a Sign API Key', 'Requête refusée temporairement (limite) — réessaie dans une minute ou ajoute une Sign API Key'],
    ['مشكلة بالإنترنت — تأكد من الاتصال', 'İnternet sorunu — bağlantını kontrol et', 'Internet problem — check your connection', 'Problème d’internet — vérifie ta connexion'],
    ['فشل الاتصال: {err}', 'Bağlantı başarısız: {err}', 'Connection failed: {err}', 'Échec de connexion : {err}'],
    ['اكتب اسم المستخدم أولاً', 'Önce kullanıcı adını yaz', 'Type the username first', 'Écris d’abord le nom d’utilisateur'],
    ['مكتبة tiktok-live-connector غير مثبتة — شغّل npm install', 'tiktok-live-connector kurulu değil — npm install çalıştır', 'tiktok-live-connector is not installed — run npm install', 'tiktok-live-connector n’est pas installé — lance npm install'],
    ['جاري الاتصال بلايف @{u}…', '@{u} canlı yayınına bağlanıyor…', 'Connecting to @{u}’s LIVE…', 'Connexion au live de @{u}…'],
    ['متصل بلايف @{u} ✅', '@{u} canlı yayınına bağlı ✅', 'Connected to @{u}’s LIVE ✅', 'Connecté au live de @{u} ✅'],
    ['تم الاتصال بلايف @{u}', '@{u} canlı yayınına bağlanıldı', 'Connected to @{u}’s LIVE', 'Connecté au live de @{u}'],
    [' (إعادة المحاولة بعد {s} ث)', ' ({s} sn sonra tekrar denenecek)', ' (retrying in {s}s)', ' (nouvel essai dans {s} s)'],
    // ---------- واجهة اللعبة ----------
    ['سباق النمور', 'Kaplan Yarışı', 'Tiger Race', 'Course des tigres'],
    ['اكتب اسم دولتك بالتعليقات وشجّع نمرها!', 'Ülkenin adını yorumlara yaz, kaplanını destekle!', 'Write your country in the comments and cheer for its tiger!', 'Écris ton pays dans les commentaires et encourage son tigre !'],
    ['المتصدر', 'LİDER', 'LEADER', 'EN TÊTE'],
    ['فاز بالسباق!', 'yarışı kazandı!', 'won the race!', 'a gagné la course !'],
    ['جولة جديدة خلال {s} ثانية', 'Yeni tur {s} saniye sonra', 'New round in {s} seconds', 'Nouvelle manche dans {s} secondes'],
    ['انضم لفريق {team}', '{team} takımına katıldı', 'joined team {team}', 'a rejoint l’équipe {team}'],
    ['أرسل {gift}', '{gift} gönderdi', 'sent {gift}', 'a envoyé {gift}'],
    ['دعم', 'destekledi', 'supported', 'a soutenu'],
    ['🔊 اضغط لتفعيل صوت الأغاني', '🔊 Şarkıların sesini açmak için tıkla', '🔊 Click to enable song sound', '🔊 Clique pour activer le son'],
    ['⚠️ لا يوجد اتصال بالسيرفر…', '⚠️ Sunucuya bağlantı yok…', '⚠️ No connection to the server…', '⚠️ Pas de connexion au serveur…']
  ];
  const DICT = { tr: {}, en: {}, fr: {} };
  for (const [ar, tr, en, fr] of S) { DICT.tr[ar] = tr; DICT.en[ar] = en; DICT.fr[ar] = fr; }

  // أسماء الدول بكل اللغات + كلمات إضافية يكتبها الناس (كردي، فارسي، ألماني، إسباني، لهجات…)
  const COUNTRIES = {
    kurdistan: { iso: null, ar: 'كردستان', tr: 'Kürdistan', en: 'Kurdistan', fr: 'Kurdistan', x: ['كوردستان', 'کوردستان', 'كرد', 'كورد', 'کورد', 'kurd', 'kurds', 'kurdish', 'kürt', 'kurde', 'kurdî', 'kurdistanê', 'kurdistane', 'kurdistán', 'kurdistão'] },
    turkey: { iso: 'TR', ar: 'تركيا', tr: 'Türkiye', en: 'Turkey', fr: 'Turquie', x: ['تركيه', 'ترکیه', 'تورکیا', 'turkiye', 'türk', 'turk', 'turkish', 'türkei', 'turquía', 'turchia', 'tirkiye', 'turks'] },
    syria: { iso: 'SY', ar: 'سوريا', tr: 'Suriye', en: 'Syria', fr: 'Syrie', x: ['سورية', 'سوريه', 'سوري', 'الشام', 'سوریه', 'syrian', 'syrien', 'siria', 'sûriye', 'surya', 'souria', 'suriya'] },
    syria_old: { iso: 'SY', ar: 'سوريا', tr: 'Suriye', en: 'Syria', fr: 'Syrie', x: ['سورية', 'سوريه', 'سوري', 'الشام', 'syrian', 'syrien', 'siria', 'souria'] },
    iraq: { iso: 'IQ', ar: 'العراق', tr: 'Irak', en: 'Iraq', fr: 'Irak', x: ['عراق', 'عراقي', 'عێراق', 'iraqi', 'irakien', 'iraq'] },
    palestine: { iso: 'PS', ar: 'فلسطين', tr: 'Filistin', en: 'Palestine', fr: 'Palestine', x: ['فلسطيني', 'غزة', 'palestina', 'palestinian', 'gaza', 'falastin', 'filastin'] },
    jordan: { iso: 'JO', ar: 'الأردن', tr: 'Ürdün', en: 'Jordan', fr: 'Jordanie', x: ['اردن', 'الاردن', 'اردني', 'urdun', 'jordania'] },
    lebanon: { iso: 'LB', ar: 'لبنان', tr: 'Lübnan', en: 'Lebanon', fr: 'Liban', x: ['لبناني', 'lubnan', 'líbano', 'libanon'] },
    egypt: { iso: 'EG', ar: 'مصر', tr: 'Mısır', en: 'Egypt', fr: 'Égypte', x: ['مصري', 'masr', 'misr', 'egipto', 'ägypten', 'egyptian'] },
    saudi: { iso: 'SA', ar: 'السعودية', tr: 'Suudi Arabistan', en: 'Saudi Arabia', fr: 'Arabie saoudite', x: ['سعودية', 'السعوديه', 'سعودي', 'ksa', 'saudi', 'suudi', 'arabie saoudite'] },
    uae: { iso: 'AE', ar: 'الإمارات', tr: 'BAE', en: 'UAE', fr: 'Émirats arabes unis', x: ['امارات', 'الامارات', 'اماراتي', 'دبي', 'emirates', 'emirats', 'dubai', 'birleşik arap emirlikleri'] },
    qatar: { iso: 'QA', ar: 'قطر', tr: 'Katar', en: 'Qatar', fr: 'Qatar', x: ['قطري', 'katar'] },
    kuwait: { iso: 'KW', ar: 'الكويت', tr: 'Kuveyt', en: 'Kuwait', fr: 'Koweït', x: ['كويت', 'كويتي', 'kuveyt'] },
    yemen: { iso: 'YE', ar: 'اليمن', tr: 'Yemen', en: 'Yemen', fr: 'Yémen', x: ['يمن', 'يمني', 'yemeni'] },
    libya: { iso: 'LY', ar: 'ليبيا', tr: 'Libya', en: 'Libya', fr: 'Libye', x: ['ليبي', 'libia', 'libyen'] },
    sudan: { iso: 'SD', ar: 'السودان', tr: 'Sudan', en: 'Sudan', fr: 'Soudan', x: ['سودان', 'سوداني'] },
    morocco: { iso: 'MA', ar: 'المغرب', tr: 'Fas', en: 'Morocco', fr: 'Maroc', x: ['مغرب', 'مغربي', 'marruecos', 'marokko', 'fas'] },
    algeria: { iso: 'DZ', ar: 'الجزائر', tr: 'Cezayir', en: 'Algeria', fr: 'Algérie', x: ['جزائر', 'جزائري', 'dz', 'dzayer', 'argelia', 'algerien'] },
    tunisia: { iso: 'TN', ar: 'تونس', tr: 'Tunus', en: 'Tunisia', fr: 'Tunisie', x: ['تونسي', 'túnez', 'tunesien'] },
    azerbaijan: { iso: 'AZ', ar: 'أذربيجان', tr: 'Azerbaycan', en: 'Azerbaijan', fr: 'Azerbaïdjan', x: ['اذربيجان', 'آذربایجان', 'azeri', 'azerbaycan', 'azərbaycan', 'aserbaidschan'] },
    afghanistan: { iso: 'AF', ar: 'أفغانستان', tr: 'Afganistan', en: 'Afghanistan', fr: 'Afghanistan', x: ['افغانستان', 'afghan', 'afgan'] },
    iran: { iso: 'IR', ar: 'إيران', tr: 'İran', en: 'Iran', fr: 'Iran', x: ['ايران', 'ایران', 'persia', 'perse'] },
    germany: { iso: 'DE', ar: 'ألمانيا', tr: 'Almanya', en: 'Germany', fr: 'Allemagne', x: ['المانيا', 'deutschland', 'alemania', 'germania'] },
    france: { iso: 'FR', ar: 'فرنسا', tr: 'Fransa', en: 'France', fr: 'France', x: ['فرنسي', 'francia', 'frankreich'] }
  };
  const ALIAS_LANGS = ['ar', 'tr', 'en', 'fr', 'de', 'es', 'fa', 'ru', 'it', 'nl', 'ur', 'pt', 'ckb', 'ku', 'az', 'he'];

  let lang = 'ar';
  function setLang(l) { lang = LANGS[l] ? l : 'ar'; return lang; }
  function getLang() { return lang; }
  function t(s, vars, l) {
    const L = l || lang;
    let r = (L !== 'ar' && DICT[L] && DICT[L][s] !== undefined) ? DICT[L][s] : s;
    if (vars) r = r.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return r;
  }
  function isoOf(flag) {
    if (!flag) return null;
    if (flag.type === 'builtin') return (COUNTRIES[flag.value] || {}).iso || null;
    if (flag.type === 'iso') return String(flag.value || '').trim().toUpperCase().slice(0, 2) || null;
    return null;
  }
  function regionName(iso, l) {
    try { return new Intl.DisplayNames([l], { type: 'region' }).of(iso); } catch (_) { return null; }
  }
  // كل الأسماء المعروفة لعلم الدولة
  function knownNames(c) {
    const out = [];
    const d = c.flag && c.flag.type === 'builtin' ? COUNTRIES[c.flag.value] : null;
    if (d) { out.push(d.ar, d.tr, d.en, d.fr, ...(d.x || [])); }
    const iso = isoOf(c.flag);
    if (iso) for (const l of ALIAS_LANGS) { const n = regionName(iso, l); if (n && n !== iso) out.push(n); }
    return out.filter(Boolean);
  }
  // اسم الدولة اللي بيظهر: إذا المستخدم ما غيّر الاسم → حسب لغة اللعبة
  function countryLabel(c, l) {
    const L = l || lang;
    if (!c) return '';
    if (c.names && c.names[L]) return c.names[L];
    const d = c.flag && c.flag.type === 'builtin' ? COUNTRIES[c.flag.value] : null;
    const iso = isoOf(c.flag);
    const auto = (d && d[L]) || (iso && regionName(iso, L)) || '';
    if (!c.name) return auto || '';
    const nn = norm(c.name);
    const isDefault = knownNames(c).some((n) => norm(n) === nn);
    return isDefault && auto ? auto : c.name;
  }
  function flagName(key, l) { const d = COUNTRIES[key]; return d ? (d[l || lang] || d.en) + (key === 'syria' ? ' ★★★' : key === 'syria_old' ? ' ★★' : '') : key; }

  // تطبيع النص للمطابقة بأي لغة: حروف صغيرة، بدون تشكيل/لهجات، توحيد الألف والياء، الحروف التركية والفرنسية
  function norm(s) {
    return String(s || '').toLocaleLowerCase('en').replace(/İ/g, 'i').replace(/ı/g, 'i')
      .normalize('NFKD').replace(/[̀-ًͯ-ٰٟـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/ۆ/g, 'و').replace(/ێ/g, 'ي')
      .replace(/ß/g, 'ss').replace(/[’'`´]/g, '').trim();
  }
  function flagEmoji(iso) { return iso && /^[A-Z]{2}$/.test(iso) ? String.fromCodePoint(...[...iso].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65)) : ''; }
  // كل الكلمات اللي بتدل على الدولة (للتعرّف على التعليقات)
  function aliases(c) {
    const set = new Set();
    for (const w of [c.name, ...(c.keywords || []), ...Object.values(c.names || {}), ...knownNames(c)]) { const n = norm(w); if (n) set.add(n); }
    return [...set];
  }
  // هل التعليق فيه اسم الدولة؟ يرجع طول أطول تطابق (0 = لا)
  function matchScore(comment, c, cache) {
    const raw = String(comment || '');
    const iso = isoOf(c.flag); const em = flagEmoji(iso);
    if (em && raw.includes(em)) return 100;
    const txt = ' ' + norm(raw).replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ';
    const list = cache ? (cache.get(c) || (cache.set(c, aliases(c)), cache.get(c))) : aliases(c);
    let best = 0;
    for (const a of list) {
      const w = a.replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (!w) continue;
      const hit = w.length <= 3 ? txt.includes(' ' + w + ' ') : txt.includes(w);   // الكلمات القصيرة لازم تكون كلمة كاملة
      if (hit && w.length > best) best = w.length;
    }
    return best;
  }

  // ترجمة صفحة كاملة: النصوص العربية الأصلية محفوظة، فبنقدر نرجع ونغيّر اللغة بأي وقت
  const AR = /[؀-ۿ]/;
  function translateDOM(rootEl) {
    if (typeof document === 'undefined') return;
    const r = rootEl || document.body;
    const walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
      if (n._src === undefined) { if (!AR.test(n.nodeValue)) continue; n._src = n.nodeValue; }
      const key = n._src.trim(); if (!key) continue;
      const tr = t(key);
      const v = n._src.replace(key, tr);
      if (n.nodeValue !== v) n.nodeValue = v;
    }
    r.querySelectorAll && r.querySelectorAll('[placeholder],[title]').forEach((el) => {
      for (const at of ['placeholder', 'title']) {
        const cur = el.getAttribute(at); if (cur == null) continue;
        const k = 'src' + at;
        if (el.dataset[k] === undefined) { if (!AR.test(cur)) continue; el.dataset[k] = cur; }
        el.setAttribute(at, t(el.dataset[k]));
      }
    });
  }

  const I18N = { LANGS, COUNTRIES, t, setLang, getLang, translateDOM, countryLabel, flagName, aliases, matchScore, norm, isoOf, flagEmoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = I18N;
  else root.I18N = I18N;
})(this);
