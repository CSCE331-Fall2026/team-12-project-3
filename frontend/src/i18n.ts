import { createContext, useContext } from 'react'

export type Language = 'en' | 'es' | 'zh' | 'hi' | 'ar' | 'fr' | 'bn' | 'pt' | 'id' | 'ur'
export type TranslationKey = keyof typeof translations.en

const translations = {
  en: {
    language: 'Language', english: 'English', spanish: 'Español', signOut: 'Sign out',
    signOutReturn: 'Sign out and return to sign-in screen', returnSignIn: 'Return to sign-in screen',
    popular: 'Popular', entrees: 'Entrees', sides: 'Sides', appetizers: 'Appetizers', drinks: 'Drinks',
    menuCategories: 'Menu categories', noItems: 'No items in this section right now.',
    madeFresh: 'Made fresh for you', menuTitle: 'What sounds good?', pickupAt: 'Pickup at', readyIn: 'Ready in 12–18 min',
    orderProgress: 'Order progress', menu: 'Menu', checkout: 'Checkout', item: 'item', items: 'items',
    loadingMenu: 'Loading the menu…', unavailable: 'Unavailable', chooseQuantities: 'Choose quantities by size',
    each: 'each', portion: 'portion', portions: 'portions', total: 'total', grandTotal: 'Total', removeOne: 'Remove one', addOne: 'Add one', quantity: 'quantity',
    currentOrder: 'Current order', yourOrder: 'Your order', subtotal: 'Subtotal', viewOrder: 'View order',
    emptyOrder: 'Your order is empty.', emptyOrderHint: 'Add something delicious to get started.',
    continueCheckout: 'Continue to checkout', tipPaymentHint: 'Choose your tip and payment at checkout.',
    almostThere: 'Almost there', reviewPay: 'Review & pay', favoritesReady: 'Your favorites, ready to go.',
    quantityLabel: 'Quantity', addTip: 'Add a tip', noTip: 'No tip', custom: 'Custom', enterAmount: 'Enter amount',
    customTipAmount: 'Custom tip amount', customTipDollars: 'Custom tip amount in dollars', paymentMethod: 'Payment method',
    creditDebit: 'Credit or debit card', diningDollars: 'Dining dollars', campusAccount: 'Campus account',
    placeOrder: 'Place order', placingOrder: 'Placing order…', backMenu: 'Back to menu', tip: 'Tip',
    orderReceived: 'Order received', thanksOrder: 'Thanks for your order!', orderPlaced: 'Your order has been placed successfully.',
    startNewOrder: 'Start a new order', paymentSelected: 'Your {method} payment was selected.', card: 'card',
    orderFailed: 'Your order could not be placed. Please try again.', categoryLoadFailed: 'A menu category could not be loaded.',
    popularLoadFailed: 'The popular menu could not be loaded.', selected: 'selected', sizeSmall: 'Small', sizeMedium: 'Medium', sizeLarge: 'Large',
    signInTagline: 'We Wok For You.', signInIntro: 'Sign in to order your favorites or keep your restaurant running smoothly.',
    signInWelcome: 'Welcome to Panda Express', signInGoogle: 'Sign in with Google to get started.',
    googleSetup: 'Google sign-in needs a client ID. Set', checkingAccount: 'Checking your account…',
    secureSignIn: 'Secure sign in · Your account, your role', freshlyPrepared: 'Freshly prepared. Always ready to serve.',
    skipMain: 'Skip to main content', headerFresh: 'FRESHLY MADE',
  },
  es: {
    language: 'Idioma', english: 'English', spanish: 'Español', signOut: 'Cerrar sesión',
    signOutReturn: 'Cerrar sesión y volver a la pantalla de inicio', returnSignIn: 'Volver a la pantalla de inicio',
    popular: 'Favoritos', entrees: 'Platos principales', sides: 'Acompañamientos', appetizers: 'Aperitivos', drinks: 'Bebidas',
    menuCategories: 'Categorías del menú', noItems: 'No hay artículos en esta sección ahora.',
    madeFresh: 'Preparado al momento para ti', menuTitle: '¿Qué te gustaría?', pickupAt: 'Recoger en', readyIn: 'Listo en 12–18 min',
    orderProgress: 'Progreso del pedido', menu: 'Menú', checkout: 'Pago', item: 'artículo', items: 'artículos',
    loadingMenu: 'Cargando el menú…', unavailable: 'No disponible', chooseQuantities: 'Elige la cantidad por tamaño',
    each: 'cada uno', portion: 'porción', portions: 'porciones', total: 'en total', grandTotal: 'Total', removeOne: 'Quitar uno', addOne: 'Agregar uno', quantity: 'cantidad',
    currentOrder: 'Pedido actual', yourOrder: 'Tu pedido', subtotal: 'Subtotal', viewOrder: 'Ver pedido',
    emptyOrder: 'Tu pedido está vacío.', emptyOrderHint: 'Agrega algo delicioso para comenzar.',
    continueCheckout: 'Continuar al pago', tipPaymentHint: 'Elige la propina y el método de pago al finalizar.',
    almostThere: 'Ya casi', reviewPay: 'Revisar y pagar', favoritesReady: 'Tus favoritos, listos para ti.',
    quantityLabel: 'Cantidad', addTip: 'Agregar propina', noTip: 'Sin propina', custom: 'Otra cantidad', enterAmount: 'Ingresar cantidad',
    customTipAmount: 'Cantidad de propina personalizada', customTipDollars: 'Cantidad de propina en dólares', paymentMethod: 'Método de pago',
    creditDebit: 'Tarjeta de crédito o débito', diningDollars: 'Saldo de comedor', campusAccount: 'Cuenta del campus',
    placeOrder: 'Realizar pedido', placingOrder: 'Realizando pedido…', backMenu: 'Volver al menú', tip: 'Propina',
    orderReceived: 'Pedido recibido', thanksOrder: '¡Gracias por tu pedido!', orderPlaced: 'Tu pedido se realizó correctamente.',
    startNewOrder: 'Comenzar otro pedido', paymentSelected: 'Seleccionaste pagar con {method}.', card: 'tarjeta',
    orderFailed: 'No se pudo realizar el pedido. Inténtalo de nuevo.', categoryLoadFailed: 'No se pudo cargar una categoría del menú.',
    popularLoadFailed: 'No se pudo cargar el menú popular.', selected: 'seleccionados', sizeSmall: 'Pequeño', sizeMedium: 'Mediano', sizeLarge: 'Grande',
    signInTagline: '¡Preparamos con cariño para ti!', signInIntro: 'Inicia sesión para pedir tus favoritos o administrar tu restaurante.',
    signInWelcome: 'Te damos la bienvenida a Panda Express', signInGoogle: 'Inicia sesión con Google para comenzar.',
    googleSetup: 'Para iniciar sesión con Google se necesita un ID de cliente. Configura', checkingAccount: 'Verificando tu cuenta…',
    secureSignIn: 'Inicio de sesión seguro · Tu cuenta, tu rol', freshlyPrepared: 'Preparado al momento. Listo para servir.',
    skipMain: 'Saltar al contenido principal', headerFresh: 'RECIÉN PREPARADO',
  },
} as const

const additionalTranslations: Partial<Record<Language, Partial<Record<TranslationKey, string>>>> = {
  zh: {
    language: '语言', signOut: '退出登录', signOutReturn: '退出并返回登录页面', returnSignIn: '返回登录页面',
    popular: '热门', entrees: '主菜', sides: '配菜', appetizers: '开胃菜', drinks: '饮料', menuCategories: '菜单类别',
    noItems: '此类别目前没有菜品。', madeFresh: '为你新鲜制作', menuTitle: '今天想吃什么？', pickupAt: '取餐地点', readyIn: '约 12–18 分钟可取',
    orderProgress: '订单进度', menu: '菜单', checkout: '结账', item: '件', items: '件', loadingMenu: '正在加载菜单…', unavailable: '暂不可用',
    chooseQuantities: '按份量选择数量', each: '每份', portion: '份', portions: '份', total: '合计', grandTotal: '总计',
    removeOne: '减少一份', addOne: '增加一份', quantity: '数量', quantityLabel: '数量', currentOrder: '当前订单', yourOrder: '您的订单',
    subtotal: '小计', viewOrder: '查看订单', emptyOrder: '订单为空。', emptyOrderHint: '添加喜欢的菜品开始点餐。',
    continueCheckout: '继续结账', tipPaymentHint: '结账时可选择小费和支付方式。', almostThere: '即将完成', reviewPay: '确认并付款',
    favoritesReady: '你喜欢的菜品已准备好。', addTip: '添加小费', noTip: '不加小费', custom: '自定义', enterAmount: '输入金额',
    customTipAmount: '自定义小费金额', customTipDollars: '自定义小费金额（美元）', paymentMethod: '支付方式',
    creditDebit: '信用卡或借记卡', diningDollars: '校园餐饮余额', campusAccount: '校园账户', placeOrder: '提交订单', placingOrder: '正在提交订单…',
    backMenu: '返回菜单', tip: '小费', orderReceived: '已收到订单', thanksOrder: '感谢您的订购！', orderPlaced: '订单已成功提交。',
    startNewOrder: '开始新订单', paymentSelected: '已选择{method}支付。', card: '银行卡', orderFailed: '无法提交订单，请重试。',
    categoryLoadFailed: '无法加载此菜单类别。', popularLoadFailed: '无法加载热门菜单。', selected: '已选择',
    sizeSmall: '小份', sizeMedium: '中份', sizeLarge: '大份', signInTagline: '为你用心烹制。',
    signInIntro: '登录后即可订购喜爱的美食或管理餐厅。', signInWelcome: '欢迎来到 Panda Express', signInGoogle: '使用 Google 登录以开始。',
    googleSetup: 'Google 登录需要客户端 ID。请设置', checkingAccount: '正在检查账户…', secureSignIn: '安全登录 · 您的账户，您的角色',
    freshlyPrepared: '新鲜制作，随时为您服务。', skipMain: '跳到主要内容', headerFresh: '新鲜制作',
  },
  hi: {
    language: 'भाषा', signOut: 'साइन आउट', signOutReturn: 'साइन आउट करके लॉगिन स्क्रीन पर जाएँ', returnSignIn: 'लॉगिन स्क्रीन पर जाएँ',
    popular: 'लोकप्रिय', entrees: 'मुख्य व्यंजन', sides: 'साइड डिश', appetizers: 'स्टार्टर', drinks: 'पेय', menuCategories: 'मेन्यू श्रेणियाँ',
    noItems: 'इस सेक्शन में अभी कोई आइटम नहीं है।', madeFresh: 'आपके लिए ताज़ा बनाया गया', menuTitle: 'क्या खाना पसंद करेंगे?', pickupAt: 'यहाँ से लें', readyIn: '12–18 मिनट में तैयार',
    orderProgress: 'ऑर्डर की प्रगति', menu: 'मेन्यू', checkout: 'भुगतान', item: 'आइटम', items: 'आइटम', loadingMenu: 'मेन्यू लोड हो रहा है…', unavailable: 'उपलब्ध नहीं',
    chooseQuantities: 'आकार के अनुसार मात्रा चुनें', each: 'प्रति आइटम', portion: 'हिस्सा', portions: 'हिस्से', total: 'कुल', grandTotal: 'कुल',
    removeOne: 'एक हटाएँ', addOne: 'एक जोड़ें', quantity: 'मात्रा', quantityLabel: 'मात्रा', currentOrder: 'मौजूदा ऑर्डर', yourOrder: 'आपका ऑर्डर',
    subtotal: 'उप-योग', viewOrder: 'ऑर्डर देखें', emptyOrder: 'आपका ऑर्डर खाली है।', emptyOrderHint: 'शुरू करने के लिए कुछ स्वादिष्ट जोड़ें।',
    continueCheckout: 'भुगतान जारी रखें', tipPaymentHint: 'भुगतान के समय टिप और तरीका चुनें।', almostThere: 'बस हो गया', reviewPay: 'जाँचें और भुगतान करें',
    favoritesReady: 'आपके पसंदीदा व्यंजन तैयार हैं।', addTip: 'टिप जोड़ें', noTip: 'कोई टिप नहीं', custom: 'अन्य', enterAmount: 'राशि दर्ज करें',
    customTipAmount: 'कस्टम टिप राशि', customTipDollars: 'डॉलर में कस्टम टिप राशि', paymentMethod: 'भुगतान का तरीका',
    creditDebit: 'क्रेडिट या डेबिट कार्ड', diningDollars: 'डाइनिंग डॉलर', campusAccount: 'कैंपस खाता', placeOrder: 'ऑर्डर करें', placingOrder: 'ऑर्डर भेजा जा रहा है…',
    backMenu: 'मेन्यू पर वापस जाएँ', tip: 'टिप', orderReceived: 'ऑर्डर मिल गया', thanksOrder: 'ऑर्डर के लिए धन्यवाद!', orderPlaced: 'आपका ऑर्डर सफलतापूर्वक हो गया।',
    startNewOrder: 'नया ऑर्डर शुरू करें', paymentSelected: '{method} भुगतान चुना गया।', card: 'कार्ड', orderFailed: 'ऑर्डर नहीं हो सका। फिर से कोशिश करें।',
    categoryLoadFailed: 'मेन्यू श्रेणी लोड नहीं हो सकी।', popularLoadFailed: 'लोकप्रिय मेन्यू लोड नहीं हो सका।', selected: 'चुने गए',
    sizeSmall: 'छोटा', sizeMedium: 'मध्यम', sizeLarge: 'बड़ा', signInTagline: 'आपके लिए, स्वाद के साथ।',
    signInIntro: 'पसंदीदा व्यंजन ऑर्डर करने या अपना रेस्टोरेंट चलाने के लिए साइन इन करें।', signInWelcome: 'Panda Express में आपका स्वागत है', signInGoogle: 'शुरू करने के लिए Google से साइन इन करें।',
    googleSetup: 'Google साइन-इन के लिए क्लाइंट ID चाहिए। सेट करें', checkingAccount: 'आपका खाता जाँचा जा रहा है…', secureSignIn: 'सुरक्षित साइन-इन · आपका खाता, आपकी भूमिका',
    freshlyPrepared: 'ताज़ा तैयार। सेवा के लिए हमेशा तैयार।', skipMain: 'मुख्य सामग्री पर जाएँ', headerFresh: 'ताज़ा बना हुआ',
  },
  ar: {
    language: 'اللغة', signOut: 'تسجيل الخروج', signOutReturn: 'تسجيل الخروج والعودة إلى صفحة الدخول', returnSignIn: 'العودة إلى صفحة الدخول',
    popular: 'الأكثر طلبًا', entrees: 'الأطباق الرئيسية', sides: 'الأطباق الجانبية', appetizers: 'المقبلات', drinks: 'المشروبات', menuCategories: 'أقسام القائمة',
    noItems: 'لا توجد أصناف في هذا القسم حاليًا.', madeFresh: 'طازج من أجلك', menuTitle: 'ماذا تشتهي؟', pickupAt: 'الاستلام من', readyIn: 'جاهز خلال 12–18 دقيقة',
    orderProgress: 'تقدم الطلب', menu: 'القائمة', checkout: 'الدفع', item: 'صنف', items: 'أصناف', loadingMenu: 'جارٍ تحميل القائمة…', unavailable: 'غير متوفر',
    chooseQuantities: 'اختر الكمية حسب الحجم', each: 'للوحدة', portion: 'حصة', portions: 'حصص', total: 'الإجمالي', grandTotal: 'الإجمالي',
    removeOne: 'إزالة واحدة', addOne: 'إضافة واحدة', quantity: 'الكمية', quantityLabel: 'الكمية', currentOrder: 'الطلب الحالي', yourOrder: 'طلبك',
    subtotal: 'المجموع الفرعي', viewOrder: 'عرض الطلب', emptyOrder: 'طلبك فارغ.', emptyOrderHint: 'أضف شيئًا لذيذًا للبدء.',
    continueCheckout: 'المتابعة للدفع', tipPaymentHint: 'اختر البقشيش وطريقة الدفع عند إتمام الطلب.', almostThere: 'اقتربنا', reviewPay: 'راجع وادفع',
    favoritesReady: 'أطباقك المفضلة جاهزة.', addTip: 'إضافة بقشيش', noTip: 'بدون بقشيش', custom: 'مخصص', enterAmount: 'أدخل المبلغ',
    customTipAmount: 'مبلغ بقشيش مخصص', customTipDollars: 'مبلغ البقشيش بالدولار', paymentMethod: 'طريقة الدفع',
    creditDebit: 'بطاقة ائتمان أو خصم', diningDollars: 'رصيد الطعام الجامعي', campusAccount: 'حساب الجامعة', placeOrder: 'إرسال الطلب', placingOrder: 'جارٍ إرسال الطلب…',
    backMenu: 'العودة إلى القائمة', tip: 'البقشيش', orderReceived: 'تم استلام الطلب', thanksOrder: 'شكرًا لطلبك!', orderPlaced: 'تم إرسال طلبك بنجاح.',
    startNewOrder: 'بدء طلب جديد', paymentSelected: 'تم اختيار الدفع بواسطة {method}.', card: 'البطاقة', orderFailed: 'تعذر إرسال الطلب. حاول مرة أخرى.',
    categoryLoadFailed: 'تعذر تحميل أحد أقسام القائمة.', popularLoadFailed: 'تعذر تحميل قائمة الأكثر طلبًا.', selected: 'محدد',
    sizeSmall: 'صغير', sizeMedium: 'متوسط', sizeLarge: 'كبير', signInTagline: 'نطبخ لك بكل حب.',
    signInIntro: 'سجّل الدخول لطلب أطباقك المفضلة أو لإدارة مطعمك.', signInWelcome: 'مرحبًا بك في Panda Express', signInGoogle: 'سجّل الدخول باستخدام Google للبدء.',
    googleSetup: 'يتطلب تسجيل الدخول عبر Google معرّف عميل. أضف', checkingAccount: 'جارٍ التحقق من حسابك…', secureSignIn: 'دخول آمن · حسابك، دورك',
    freshlyPrepared: 'طازج دائمًا وجاهز للتقديم.', skipMain: 'انتقل إلى المحتوى الرئيسي', headerFresh: 'طازج دائمًا',
  },
  fr: {
    language: 'Langue', signOut: 'Déconnexion', signOutReturn: 'Se déconnecter et revenir à la connexion', returnSignIn: 'Revenir à la connexion',
    popular: 'Populaires', entrees: 'Plats principaux', sides: 'Accompagnements', appetizers: 'Entrées', drinks: 'Boissons', menuCategories: 'Catégories du menu',
    noItems: 'Aucun article dans cette section pour le moment.', madeFresh: 'Préparé frais pour vous', menuTitle: 'Qu’est-ce qui vous ferait envie ?', pickupAt: 'À retirer au', readyIn: 'Prêt dans 12 à 18 min',
    orderProgress: 'Progression de la commande', menu: 'Menu', checkout: 'Paiement', item: 'article', items: 'articles', loadingMenu: 'Chargement du menu…', unavailable: 'Indisponible',
    chooseQuantities: 'Choisissez la quantité par taille', each: 'l’unité', portion: 'portion', portions: 'portions', total: 'au total', grandTotal: 'Total',
    removeOne: 'En retirer un', addOne: 'En ajouter un', quantity: 'quantité', quantityLabel: 'Quantité', currentOrder: 'Commande actuelle', yourOrder: 'Votre commande',
    subtotal: 'Sous-total', viewOrder: 'Voir la commande', emptyOrder: 'Votre commande est vide.', emptyOrderHint: 'Ajoutez quelque chose de délicieux pour commencer.',
    continueCheckout: 'Continuer vers le paiement', tipPaymentHint: 'Choisissez le pourboire et le paiement à la caisse.', almostThere: 'Presque terminé', reviewPay: 'Vérifier et payer',
    favoritesReady: 'Vos plats préférés sont prêts.', addTip: 'Ajouter un pourboire', noTip: 'Sans pourboire', custom: 'Personnalisé', enterAmount: 'Saisir un montant',
    customTipAmount: 'Montant du pourboire personnalisé', customTipDollars: 'Montant du pourboire en dollars', paymentMethod: 'Mode de paiement',
    creditDebit: 'Carte de crédit ou de débit', diningDollars: 'Crédit repas', campusAccount: 'Compte du campus', placeOrder: 'Commander', placingOrder: 'Commande en cours…',
    backMenu: 'Retour au menu', tip: 'Pourboire', orderReceived: 'Commande reçue', thanksOrder: 'Merci pour votre commande !', orderPlaced: 'Votre commande a bien été passée.',
    startNewOrder: 'Commencer une nouvelle commande', paymentSelected: 'Paiement par {method} sélectionné.', card: 'carte', orderFailed: 'Impossible de passer la commande. Réessayez.',
    categoryLoadFailed: 'Impossible de charger une catégorie du menu.', popularLoadFailed: 'Impossible de charger les plats populaires.', selected: 'sélectionné(s)',
    sizeSmall: 'Petit', sizeMedium: 'Moyen', sizeLarge: 'Grand', signInTagline: 'Nous cuisinons pour vous.',
    signInIntro: 'Connectez-vous pour commander vos plats préférés ou gérer votre restaurant.', signInWelcome: 'Bienvenue chez Panda Express', signInGoogle: 'Connectez-vous avec Google pour commencer.',
    googleSetup: 'La connexion Google nécessite un identifiant client. Définissez', checkingAccount: 'Vérification de votre compte…', secureSignIn: 'Connexion sécurisée · Votre compte, votre rôle',
    freshlyPrepared: 'Préparé frais. Toujours prêt à servir.', skipMain: 'Passer au contenu principal', headerFresh: 'PRÉPARÉ FRAIS',
  },
  bn: {
    language: 'ভাষা', signOut: 'সাইন আউট', signOutReturn: 'সাইন আউট করে লগইন স্ক্রিনে ফিরুন', returnSignIn: 'লগইন স্ক্রিনে ফিরুন',
    popular: 'জনপ্রিয়', entrees: 'মূল পদ', sides: 'সাইড ডিশ', appetizers: 'অ্যাপেটাইজার', drinks: 'পানীয়', menuCategories: 'মেনুর বিভাগ',
    noItems: 'এই বিভাগে এখন কোনো খাবার নেই।', madeFresh: 'আপনার জন্য তাজা তৈরি', menuTitle: 'কী খেতে ইচ্ছা করছে?', pickupAt: 'সংগ্রহের স্থান', readyIn: '১২–১৮ মিনিটে প্রস্তুত',
    orderProgress: 'অর্ডারের অগ্রগতি', menu: 'মেনু', checkout: 'চেকআউট', item: 'টি আইটেম', items: 'টি আইটেম', loadingMenu: 'মেনু লোড হচ্ছে…', unavailable: 'পাওয়া যাচ্ছে না',
    chooseQuantities: 'আকার অনুযায়ী পরিমাণ বেছে নিন', each: 'প্রতি আইটেম', portion: 'পরিবেশন', portions: 'পরিবেশন', total: 'মোট', grandTotal: 'সর্বমোট',
    removeOne: 'একটি সরান', addOne: 'একটি যোগ করুন', quantity: 'পরিমাণ', quantityLabel: 'পরিমাণ', currentOrder: 'বর্তমান অর্ডার', yourOrder: 'আপনার অর্ডার',
    subtotal: 'উপমোট', viewOrder: 'অর্ডার দেখুন', emptyOrder: 'আপনার অর্ডার খালি।', emptyOrderHint: 'শুরু করতে পছন্দের কিছু যোগ করুন।',
    continueCheckout: 'চেকআউটে যান', tipPaymentHint: 'চেকআউটে টিপ ও পেমেন্ট পদ্ধতি বেছে নিন।', almostThere: 'প্রায় শেষ', reviewPay: 'পর্যালোচনা ও পেমেন্ট',
    favoritesReady: 'আপনার পছন্দের খাবার প্রস্তুত।', addTip: 'টিপ যোগ করুন', noTip: 'টিপ নয়', custom: 'নিজস্ব', enterAmount: 'পরিমাণ লিখুন',
    customTipAmount: 'নিজস্ব টিপের পরিমাণ', customTipDollars: 'ডলারে নিজস্ব টিপের পরিমাণ', paymentMethod: 'পেমেন্ট পদ্ধতি',
    creditDebit: 'ক্রেডিট বা ডেবিট কার্ড', diningDollars: 'ক্যাম্পাস খাবার ক্রেডিট', campusAccount: 'ক্যাম্পাস অ্যাকাউন্ট', placeOrder: 'অর্ডার দিন', placingOrder: 'অর্ডার পাঠানো হচ্ছে…',
    backMenu: 'মেনুতে ফিরুন', tip: 'টিপ', orderReceived: 'অর্ডার পাওয়া গেছে', thanksOrder: 'অর্ডারের জন্য ধন্যবাদ!', orderPlaced: 'আপনার অর্ডার সফলভাবে দেওয়া হয়েছে।',
    startNewOrder: 'নতুন অর্ডার শুরু করুন', paymentSelected: '{method} পেমেন্ট বেছে নেওয়া হয়েছে।', card: 'কার্ড', orderFailed: 'অর্ডার দেওয়া যায়নি। আবার চেষ্টা করুন।',
    categoryLoadFailed: 'মেনুর একটি বিভাগ লোড করা যায়নি।', popularLoadFailed: 'জনপ্রিয় মেনু লোড করা যায়নি।', selected: 'নির্বাচিত',
    sizeSmall: 'ছোট', sizeMedium: 'মাঝারি', sizeLarge: 'বড়', signInTagline: 'আপনার জন্য যত্নে রান্না।',
    signInIntro: 'পছন্দের খাবার অর্ডার করতে বা রেস্টুরেন্ট পরিচালনা করতে সাইন ইন করুন।', signInWelcome: 'Panda Express-এ স্বাগতম', signInGoogle: 'শুরু করতে Google দিয়ে সাইন ইন করুন।',
    googleSetup: 'Google সাইন-ইনের জন্য ক্লায়েন্ট আইডি দরকার। সেট করুন', checkingAccount: 'আপনার অ্যাকাউন্ট যাচাই হচ্ছে…', secureSignIn: 'নিরাপদ সাইন-ইন · আপনার অ্যাকাউন্ট, আপনার ভূমিকা',
    freshlyPrepared: 'তাজা তৈরি। পরিবেশনের জন্য প্রস্তুত।', skipMain: 'মূল বিষয়বস্তুতে যান', headerFresh: 'তাজা তৈরি',
  },
  pt: {
    language: 'Idioma', signOut: 'Sair', signOutReturn: 'Sair e voltar à tela de acesso', returnSignIn: 'Voltar à tela de acesso',
    popular: 'Populares', entrees: 'Pratos principais', sides: 'Acompanhamentos', appetizers: 'Aperitivos', drinks: 'Bebidas', menuCategories: 'Categorias do menu',
    noItems: 'Não há itens nesta seção agora.', madeFresh: 'Feito na hora para você', menuTitle: 'O que você gostaria?', pickupAt: 'Retirada em', readyIn: 'Pronto em 12–18 min',
    orderProgress: 'Progresso do pedido', menu: 'Menu', checkout: 'Pagamento', item: 'item', items: 'itens', loadingMenu: 'Carregando o menu…', unavailable: 'Indisponível',
    chooseQuantities: 'Escolha a quantidade por tamanho', each: 'cada', portion: 'porção', portions: 'porções', total: 'no total', grandTotal: 'Total',
    removeOne: 'Remover um', addOne: 'Adicionar um', quantity: 'quantidade', quantityLabel: 'Quantidade', currentOrder: 'Pedido atual', yourOrder: 'Seu pedido',
    subtotal: 'Subtotal', viewOrder: 'Ver pedido', emptyOrder: 'Seu pedido está vazio.', emptyOrderHint: 'Adicione algo delicioso para começar.',
    continueCheckout: 'Continuar para pagamento', tipPaymentHint: 'Escolha a gorjeta e o pagamento ao finalizar.', almostThere: 'Quase lá', reviewPay: 'Revise e pague',
    favoritesReady: 'Seus pratos favoritos estão prontos.', addTip: 'Adicionar gorjeta', noTip: 'Sem gorjeta', custom: 'Personalizada', enterAmount: 'Informe o valor',
    customTipAmount: 'Valor personalizado da gorjeta', customTipDollars: 'Valor da gorjeta em dólares', paymentMethod: 'Forma de pagamento',
    creditDebit: 'Cartão de crédito ou débito', diningDollars: 'Crédito de alimentação', campusAccount: 'Conta do campus', placeOrder: 'Fazer pedido', placingOrder: 'Enviando pedido…',
    backMenu: 'Voltar ao menu', tip: 'Gorjeta', orderReceived: 'Pedido recebido', thanksOrder: 'Agradecemos seu pedido!', orderPlaced: 'Seu pedido foi feito com sucesso.',
    startNewOrder: 'Começar novo pedido', paymentSelected: 'Pagamento por {method} selecionado.', card: 'cartão', orderFailed: 'Não foi possível fazer o pedido. Tente novamente.',
    categoryLoadFailed: 'Não foi possível carregar uma categoria do menu.', popularLoadFailed: 'Não foi possível carregar o menu popular.', selected: 'selecionado(s)',
    sizeSmall: 'Pequeno', sizeMedium: 'Médio', sizeLarge: 'Grande', signInTagline: 'Feito com carinho para você.',
    signInIntro: 'Entre para pedir seus pratos favoritos ou administrar seu restaurante.', signInWelcome: 'Bem-vindo ao Panda Express', signInGoogle: 'Entre com o Google para começar.',
    googleSetup: 'O acesso do Google precisa de um ID de cliente. Configure', checkingAccount: 'Verificando sua conta…', secureSignIn: 'Acesso seguro · Sua conta, sua função',
    freshlyPrepared: 'Preparado na hora. Sempre pronto para servir.', skipMain: 'Ir para o conteúdo principal', headerFresh: 'FEITO NA HORA',
  },
  id: {
    language: 'Bahasa', signOut: 'Keluar', signOutReturn: 'Keluar dan kembali ke halaman masuk', returnSignIn: 'Kembali ke halaman masuk',
    popular: 'Populer', entrees: 'Hidangan utama', sides: 'Lauk', appetizers: 'Makanan pembuka', drinks: 'Minuman', menuCategories: 'Kategori menu',
    noItems: 'Belum ada item di bagian ini.', madeFresh: 'Dibuat segar untuk Anda', menuTitle: 'Ingin makan apa?', pickupAt: 'Ambil di', readyIn: 'Siap dalam 12–18 menit',
    orderProgress: 'Progres pesanan', menu: 'Menu', checkout: 'Pembayaran', item: 'item', items: 'item', loadingMenu: 'Memuat menu…', unavailable: 'Tidak tersedia',
    chooseQuantities: 'Pilih jumlah berdasarkan ukuran', each: 'per item', portion: 'porsi', portions: 'porsi', total: 'total', grandTotal: 'Total',
    removeOne: 'Kurangi satu', addOne: 'Tambah satu', quantity: 'jumlah', quantityLabel: 'Jumlah', currentOrder: 'Pesanan saat ini', yourOrder: 'Pesanan Anda',
    subtotal: 'Subtotal', viewOrder: 'Lihat pesanan', emptyOrder: 'Pesanan Anda kosong.', emptyOrderHint: 'Tambahkan hidangan untuk mulai memesan.',
    continueCheckout: 'Lanjut ke pembayaran', tipPaymentHint: 'Pilih tip dan metode pembayaran saat checkout.', almostThere: 'Sebentar lagi', reviewPay: 'Tinjau & bayar',
    favoritesReady: 'Hidangan favorit Anda siap.', addTip: 'Tambahkan tip', noTip: 'Tanpa tip', custom: 'Kustom', enterAmount: 'Masukkan jumlah',
    customTipAmount: 'Jumlah tip kustom', customTipDollars: 'Jumlah tip kustom dalam dolar', paymentMethod: 'Metode pembayaran',
    creditDebit: 'Kartu kredit atau debit', diningDollars: 'Saldo makan kampus', campusAccount: 'Akun kampus', placeOrder: 'Buat pesanan', placingOrder: 'Mengirim pesanan…',
    backMenu: 'Kembali ke menu', tip: 'Tip', orderReceived: 'Pesanan diterima', thanksOrder: 'Terima kasih atas pesanan Anda!', orderPlaced: 'Pesanan berhasil dibuat.',
    startNewOrder: 'Mulai pesanan baru', paymentSelected: 'Pembayaran {method} dipilih.', card: 'kartu', orderFailed: 'Pesanan tidak dapat dibuat. Silakan coba lagi.',
    categoryLoadFailed: 'Kategori menu tidak dapat dimuat.', popularLoadFailed: 'Menu populer tidak dapat dimuat.', selected: 'dipilih',
    sizeSmall: 'Kecil', sizeMedium: 'Sedang', sizeLarge: 'Besar', signInTagline: 'Dimasak khusus untuk Anda.',
    signInIntro: 'Masuk untuk memesan favorit atau mengelola restoran Anda.', signInWelcome: 'Selamat datang di Panda Express', signInGoogle: 'Masuk dengan Google untuk memulai.',
    googleSetup: 'Login Google memerlukan ID klien. Atur', checkingAccount: 'Memeriksa akun Anda…', secureSignIn: 'Login aman · Akun Anda, peran Anda',
    freshlyPrepared: 'Dimasak segar. Siap disajikan.', skipMain: 'Lewati ke konten utama', headerFresh: 'DIBUAT SEGAR',
  },
  ur: {
    language: 'زبان', signOut: 'سائن آؤٹ', signOutReturn: 'سائن آؤٹ کرکے لاگ اِن صفحے پر واپس جائیں', returnSignIn: 'لاگ اِن صفحے پر واپس جائیں',
    popular: 'مقبول', entrees: 'مرکزی کھانے', sides: 'سائیڈ ڈشز', appetizers: 'اسٹارٹرز', drinks: 'مشروبات', menuCategories: 'مینو کی اقسام',
    noItems: 'اس حصے میں ابھی کوئی آئٹم نہیں۔', madeFresh: 'آپ کے لیے تازہ تیار', menuTitle: 'کیا کھانا پسند کریں گے؟', pickupAt: 'یہاں سے وصول کریں', readyIn: '12–18 منٹ میں تیار',
    orderProgress: 'آرڈر کی پیش رفت', menu: 'مینو', checkout: 'ادائیگی', item: 'آئٹم', items: 'آئٹمز', loadingMenu: 'مینو لوڈ ہو رہا ہے…', unavailable: 'دستیاب نہیں',
    chooseQuantities: 'سائز کے مطابق مقدار منتخب کریں', each: 'فی آئٹم', portion: 'حصہ', portions: 'حصے', total: 'کل', grandTotal: 'مجموعی رقم',
    removeOne: 'ایک ہٹائیں', addOne: 'ایک شامل کریں', quantity: 'مقدار', quantityLabel: 'مقدار', currentOrder: 'موجودہ آرڈر', yourOrder: 'آپ کا آرڈر',
    subtotal: 'ذیلی کل', viewOrder: 'آرڈر دیکھیں', emptyOrder: 'آپ کا آرڈر خالی ہے۔', emptyOrderHint: 'شروع کرنے کے لیے کچھ مزیدار شامل کریں۔',
    continueCheckout: 'ادائیگی جاری رکھیں', tipPaymentHint: 'ادائیگی کے وقت ٹِپ اور طریقہ منتخب کریں۔', almostThere: 'بس مکمل ہونے والا ہے', reviewPay: 'جائزہ لیں اور ادائیگی کریں',
    favoritesReady: 'آپ کے پسندیدہ کھانے تیار ہیں۔', addTip: 'ٹِپ شامل کریں', noTip: 'کوئی ٹِپ نہیں', custom: 'حسبِ ضرورت', enterAmount: 'رقم درج کریں',
    customTipAmount: 'حسبِ ضرورت ٹِپ کی رقم', customTipDollars: 'ڈالر میں ٹِپ کی رقم', paymentMethod: 'ادائیگی کا طریقہ',
    creditDebit: 'کریڈٹ یا ڈیبٹ کارڈ', diningDollars: 'کیمپس کھانے کا بیلنس', campusAccount: 'کیمپس اکاؤنٹ', placeOrder: 'آرڈر دیں', placingOrder: 'آرڈر بھیجا جا رہا ہے…',
    backMenu: 'مینو پر واپس جائیں', tip: 'ٹِپ', orderReceived: 'آرڈر موصول ہوگیا', thanksOrder: 'آرڈر کے لیے شکریہ!', orderPlaced: 'آپ کا آرڈر کامیابی سے دے دیا گیا۔',
    startNewOrder: 'نیا آرڈر شروع کریں', paymentSelected: '{method} سے ادائیگی منتخب کی گئی۔', card: 'کارڈ', orderFailed: 'آرڈر نہیں ہو سکا۔ دوبارہ کوشش کریں۔',
    categoryLoadFailed: 'مینو کی ایک قسم لوڈ نہیں ہو سکی۔', popularLoadFailed: 'مقبول مینو لوڈ نہیں ہو سکا۔', selected: 'منتخب',
    sizeSmall: 'چھوٹا', sizeMedium: 'درمیانہ', sizeLarge: 'بڑا', signInTagline: 'آپ کے لیے، محبت سے تیار۔',
    signInIntro: 'پسندیدہ کھانے منگوانے یا ریسٹورنٹ چلانے کے لیے سائن اِن کریں۔', signInWelcome: 'Panda Express میں خوش آمدید', signInGoogle: 'شروع کرنے کے لیے Google سے سائن اِن کریں۔',
    googleSetup: 'Google سائن اِن کے لیے کلائنٹ ID درکار ہے۔ سیٹ کریں', checkingAccount: 'آپ کا اکاؤنٹ چیک ہو رہا ہے…', secureSignIn: 'محفوظ سائن اِن · آپ کا اکاؤنٹ، آپ کا کردار',
    freshlyPrepared: 'تازہ تیار۔ پیش کرنے کے لیے ہمیشہ تیار۔', skipMain: 'مرکزی مواد پر جائیں', headerFresh: 'تازہ تیار',
  },
}

/**
 * Returns a user-interface string in the requested language.
 *
 * Translations fall back to English when a language or key has no translation, so the returned
 * string is always displayable.
 *
 * @category Translation
 * @param {Language} language - Language currently selected by the user.
 * @param {TranslationKey} key - Identifier of the user-interface string to translate.
 * @returns {string} The translated string, or the English text when no translation is available.
 * @example
 * const title = translate('es', 'menuTitle')
 */
export function translate(language: Language, key: TranslationKey) {
  if (language === 'en' || language === 'es') return translations[language][key]
  return additionalTranslations[language]?.[key] ?? translations.en[key]
}

const menuNames: Partial<Record<Language, Record<string, string>>> = {
  es: {
  'mushroom chicken': 'Pollo con champiñones',
  'kung pao chicken': 'Pollo Kung Pao',
  'the original orange chicken': 'Pollo a la naranja original',
  'honey sesame chicken breast': 'Pechuga de pollo con miel y ajonjolí',
  'grilled teriyaki chicken': 'Pollo teriyaki a la parrilla',
  'broccoli beef': 'Carne de res con brócoli',
  'beijing beef': 'Carne de res estilo Pekín',
  'white steamed rice': 'Arroz blanco al vapor',
  'fried rice': 'Arroz frito',
  'chow mein': 'Fideos Chow Mein',
  'super greens': 'Verduras verdes',
  'fanta orange': 'Fanta de naranja',
  'veggie spring roll': 'Rollo primavera de verduras',
  'chicken egg roll': 'Rollito de huevo con pollo',
  'cream cheese rangoon': 'Wantán de queso crema',
  'fortune cookie': 'Galleta de la fortuna',
  },
  zh: {
    'mushroom chicken': '蘑菇鸡', 'kung pao chicken': '宫保鸡丁', 'the original orange chicken': '经典陈皮鸡',
    'honey sesame chicken breast': '蜂蜜芝麻鸡胸肉', 'grilled teriyaki chicken': '炭烤照烧鸡', 'broccoli beef': '西兰花牛肉', 'beijing beef': '北京牛肉',
    'white steamed rice': '白米饭', 'fried rice': '炒饭', 'chow mein': '炒面', 'super greens': '精选绿蔬', 'fanta orange': '芬达橙味汽水',
    'veggie spring roll': '蔬菜春卷', 'chicken egg roll': '鸡肉蛋卷', 'cream cheese rangoon': '奶油奶酪云吞', 'fortune cookie': '幸运饼干',
  },
  hi: {
    'mushroom chicken': 'मशरूम चिकन', 'kung pao chicken': 'कुंग पाओ चिकन', 'the original orange chicken': 'ओरिजिनल ऑरेंज चिकन',
    'honey sesame chicken breast': 'हनी तिल चिकन ब्रेस्ट', 'grilled teriyaki chicken': 'ग्रिल्ड तेरियाकी चिकन', 'broccoli beef': 'ब्रोकोली बीफ़', 'beijing beef': 'बीजिंग बीफ़',
    'white steamed rice': 'सादा भाप में पका चावल', 'fried rice': 'फ्राइड राइस', 'chow mein': 'चाउमीन नूडल्स', 'super greens': 'ताज़ी हरी सब्ज़ियाँ', 'fanta orange': 'फैंटा ऑरेंज',
    'veggie spring roll': 'सब्ज़ियों का स्प्रिंग रोल', 'chicken egg roll': 'चिकन एग रोल', 'cream cheese rangoon': 'क्रीम चीज़ रंगून', 'fortune cookie': 'फॉर्च्यून कुकी',
  },
  ar: {
    'mushroom chicken': 'دجاج بالفطر', 'kung pao chicken': 'دجاج كونغ باو', 'the original orange chicken': 'دجاج البرتقال الأصلي',
    'honey sesame chicken breast': 'صدر دجاج بالعسل والسمسم', 'grilled teriyaki chicken': 'دجاج ترياكي مشوي', 'broccoli beef': 'لحم بقري بالبروكلي', 'beijing beef': 'لحم بقري على طريقة بكين',
    'white steamed rice': 'أرز أبيض مطهو على البخار', 'fried rice': 'أرز مقلي', 'chow mein': 'نودلز تشاو مين', 'super greens': 'خضروات خضراء مشكلة', 'fanta orange': 'فانتا برتقال',
    'veggie spring roll': 'لفائف ربيعية بالخضار', 'chicken egg roll': 'لفائف بيض بالدجاج', 'cream cheese rangoon': 'رونغون بالجبنة الكريمية', 'fortune cookie': 'بسكويت الحظ',
  },
  fr: {
    'mushroom chicken': 'Poulet aux champignons', 'kung pao chicken': 'Poulet kung pao', 'the original orange chicken': 'Poulet à l’orange classique',
    'honey sesame chicken breast': 'Blanc de poulet au miel et sésame', 'grilled teriyaki chicken': 'Poulet teriyaki grillé', 'broccoli beef': 'Bœuf au brocoli', 'beijing beef': 'Bœuf à la pékinoise',
    'white steamed rice': 'Riz blanc vapeur', 'fried rice': 'Riz sauté', 'chow mein': 'Nouilles chow mein', 'super greens': 'Légumes verts', 'fanta orange': 'Fanta orange',
    'veggie spring roll': 'Rouleau de printemps aux légumes', 'chicken egg roll': 'Rouleau aux œufs au poulet', 'cream cheese rangoon': 'Ravioli au fromage frais', 'fortune cookie': 'Biscuit chinois porte-bonheur',
  },
  bn: {
    'mushroom chicken': 'মাশরুম চিকেন', 'kung pao chicken': 'কুং পাও চিকেন', 'the original orange chicken': 'অরিজিনাল অরেঞ্জ চিকেন',
    'honey sesame chicken breast': 'মধু তিল চিকেন ব্রেস্ট', 'grilled teriyaki chicken': 'গ্রিলড তেরিয়াকি চিকেন', 'broccoli beef': 'ব্রকলি বিফ', 'beijing beef': 'বেইজিং বিফ',
    'white steamed rice': 'সাদা ভাপা ভাত', 'fried rice': 'ফ্রাইড রাইস', 'chow mein': 'চাও মেইন নুডলস', 'super greens': 'তাজা সবুজ সবজি', 'fanta orange': 'ফ্যান্টা অরেঞ্জ',
    'veggie spring roll': 'সবজির স্প্রিং রোল', 'chicken egg roll': 'চিকেন এগ রোল', 'cream cheese rangoon': 'ক্রিম চিজ র‍্যাঙ্গুন', 'fortune cookie': 'ফরচুন কুকি',
  },
  pt: {
    'mushroom chicken': 'Frango com cogumelos', 'kung pao chicken': 'Frango kung pao', 'the original orange chicken': 'Frango à laranja original',
    'honey sesame chicken breast': 'Peito de frango com mel e gergelim', 'grilled teriyaki chicken': 'Frango teriyaki grelhado', 'broccoli beef': 'Carne com brócolis', 'beijing beef': 'Carne ao estilo de Pequim',
    'white steamed rice': 'Arroz branco no vapor', 'fried rice': 'Arroz frito', 'chow mein': 'Macarrão chow mein', 'super greens': 'Legumes verdes', 'fanta orange': 'Fanta laranja',
    'veggie spring roll': 'Rolinho primavera de legumes', 'chicken egg roll': 'Rolinho de ovo com frango', 'cream cheese rangoon': 'Rangoon de cream cheese', 'fortune cookie': 'Biscoito da sorte',
  },
  id: {
    'mushroom chicken': 'Ayam jamur', 'kung pao chicken': 'Ayam kung pao', 'the original orange chicken': 'Ayam jeruk original',
    'honey sesame chicken breast': 'Dada ayam madu wijen', 'grilled teriyaki chicken': 'Ayam teriyaki panggang', 'broccoli beef': 'Daging sapi brokoli', 'beijing beef': 'Daging sapi gaya Beijing',
    'white steamed rice': 'Nasi putih kukus', 'fried rice': 'Nasi goreng', 'chow mein': 'Mi chow mein', 'super greens': 'Sayuran hijau', 'fanta orange': 'Fanta jeruk',
    'veggie spring roll': 'Lumpia sayur', 'chicken egg roll': 'Lumpia telur ayam', 'cream cheese rangoon': 'Rangoon krim keju', 'fortune cookie': 'Kue keberuntungan',
  },
  ur: {
    'mushroom chicken': 'مشروم چکن', 'kung pao chicken': 'کنگ پاؤ چکن', 'the original orange chicken': 'اصل اورنج چکن',
    'honey sesame chicken breast': 'شہد تل چکن بریسٹ', 'grilled teriyaki chicken': 'گرلڈ تریاکی چکن', 'broccoli beef': 'بروکلی بیف', 'beijing beef': 'بیجنگ بیف',
    'white steamed rice': 'سادہ بھاپ میں پکا چاول', 'fried rice': 'فرائیڈ رائس', 'chow mein': 'چاؤ مین نوڈلز', 'super greens': 'تازہ سبز سبزیاں', 'fanta orange': 'فانٹا اورنج',
    'veggie spring roll': 'سبزیوں کا اسپرنگ رول', 'chicken egg roll': 'چکن ایگ رول', 'cream cheese rangoon': 'کریم چیز رنگون', 'fortune cookie': 'فارچیون کوکی',
  },
}

/**
 * Returns a menu item's display name in the requested language.
 *
 * Names without a translation are returned unchanged, which keeps backend-provided items displayable.
 * Matching ignores surrounding whitespace and letter case.
 *
 * @category Translation
 * @param {string} name - Menu item name as provided by the backend.
 * @param {Language} language - Language currently selected by the user.
 * @returns {string} The translated item name, or the original name when no translation is available.
 * @example
 * const name = translateMenuItemName('Chow Mein', 'es')
 */
export function translateMenuItemName(name: string, language: Language) {
  return menuNames[language]?.[name.trim().toLocaleLowerCase('en-US')] ?? name
}

/**
 * Returns a readable label for a menu item size in the requested language.
 *
 * Recognized sizes are small, medium, and large; any other size is title-cased and returned as-is.
 *
 * @category Translation
 * @param {string} size - Size value from the menu item, such as `SMALL`.
 * @param {Language} language - Language currently selected by the user.
 * @returns {string} The localized or title-cased size label.
 * @example
 * const label = translateMenuItemSize('LARGE', 'fr')
 */
export function translateMenuItemSize(size: string, language: Language) {
  if (language === 'en') return size.charAt(0) + size.slice(1).toLowerCase()
  const key = size.toUpperCase() === 'SMALL' ? 'sizeSmall' : size.toUpperCase() === 'MEDIUM' ? 'sizeMedium' : size.toUpperCase() === 'LARGE' ? 'sizeLarge' : null
  return key ? translate(language, key) : size.charAt(0) + size.slice(1).toLowerCase()
}

/**
 * React context holding the language selected by the user.
 *
 * The application provides this value; read it through {@link useLanguage} rather than consuming the
 * context directly.
 *
 * @category Translation
 */
export const LanguageContext = createContext<Language>('en')

/**
 * Reads the language currently selected by the user from React context.
 *
 * @category Translation
 * @returns {Language} The active language code.
 * @example
 * const language = useLanguage()
 */
export const useLanguage = () => useContext(LanguageContext)

/** Languages offered in the application's language picker, with their native names. */
export const supportedLanguages: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'zh', name: '中文' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'es', name: 'Español' },
  { code: 'ar', name: 'العربية' },
  { code: 'fr', name: 'Français' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'pt', name: 'Português' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'ur', name: 'اردو' },
]

/**
 * Checks whether a stored or user-provided value is a supported language code.
 *
 * Use this to validate the saved language preference before applying it.
 *
 * @category Translation
 * @param {string | null} value - Value to check, such as a value restored from storage.
 * @returns {boolean} `true` when the application supports the value as a language.
 * @example
 * const saved = window.localStorage.getItem('order-language')
 * const language = isLanguage(saved) ? saved : 'en'
 */
export function isLanguage(value: string | null): value is Language {
  return supportedLanguages.some(({ code }) => code === value)
}
