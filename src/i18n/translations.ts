export type Lang = 'fr' | 'ar';

export interface TranslationSchema {
  meta: {
    title: string;
    currency: string;
    productName: string;
  };
  nav: {
    details: string;
    pack: string;
    faq: string;
    orderCta: string;
    switchLangLabel: string;
    switchLangText: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    codNote: string;
    ctaPrimary: string;
    ctaSecondary: string;
    trustNoOnlinePay: string;
    trustDelivery: string;
    imageAlt: string;
    stageLeftBadge: string;
    stageRightBadge: string;
  };
  video: {
    ariaSection: string;
    ariaCanvas: string;
    badgePreview: string;
    badgeScroll: string;
    play: string;
    pause: string;
    eyebrow: string;
    title: string;
    steps: { label: string; title: string; text: string }[];
  };
  stories: {
    step: string;
    title: string;
    description: string;
    imageAlt: string;
  }[];
  offer: {
    eyebrow: string;
    title: string;
    description: string;
    items: string[];
    priceLabel: string;
    deliveryNote: string;
    cta: string;
  };
  order: {
    eyebrow: string;
    title: string;
    subtitle: string;
    fields: {
      fullNameLabel: string;
      fullNamePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      deliveryModeLabel: string;
      deliveryHome: string;
      deliveryHomeDesc: string;
      deliveryDesk: string;
      deliveryDeskDesc: string;
      wilayaLabel: string;
      communeLabel: string;
      communePlaceholder: string;
      addressLabel: string;
      addressOptionalLabel: string;
      addressPlaceholder: string;
      quantityLabel: string;
      perPack: string;
      decreaseQty: string;
      increaseQty: string;
    };
    errors: {
      fullName: string;
      phone: string;
      wilayaCode: string;
      commune: string;
      address: string;
      storageInvalid: string;
      storageVerify: string;
      genericSubmit: string;
    };
    summary: {
      deliveryPrefix: string;
      estimatedNote: string;
      totalLabel: string;
      submitIdle: string;
      submitLoading: string;
      whatsappOrderCta: string;
    };
    confirmed: {
      eyebrow: string;
      greetingPrefix: string;
      messagePart1: string;
      messagePart2: string;
      messagePart3: string;
      productLabel: string;
      destinationLabel: string;
      deliveryModeLabel: string;
      communeLabel: string;
      totalLabel: string;
      whatsappConfirmCta: string;
      newOrderCta: string;
    };
  };
  faq: {
    eyebrow: string;
    title: string;
    items: { q: string; a: string }[];
  };
  footer: {
    tagline: string;
    whatsapp: string;
    reducedMotionOn: string;
    reducedMotionOff: string;
  };
  mobileBar: {
    label: string;
    cta: string;
  };
}

export const TRANSLATIONS: Record<Lang, TranslationSchema> = {
  fr: {
    meta: {
      title: 'TOUCH & CLEAN — Pack 2 Stylets Capacitifs + Kit Nettoyage',
      currency: 'DA',
      productName: 'PACK TOUCH & CLEAN',
    },
    nav: {
      details: 'Détails',
      pack: 'Le Pack',
      faq: 'FAQ',
      orderCta: 'Commander',
      switchLangLabel: 'Passer le site en arabe',
      switchLangText: 'العربية',
    },
    hero: {
      badge: 'Pack Touch & Clean',
      titleLine1: 'Précision au doigt.',
      titleLine2: 'Écran impeccable.',
      description:
        'Deux stylets capacitifs universels (Argent brossé et Noir Mat) accompagnés d’un kit de nettoyage complet pour garder vos écrans nets au quotidien.',
      codNote: 'Paiement à la livraison • 58 wilayas',
      ctaPrimary: 'Commander maintenant',
      ctaSecondary: 'Explorer le pack',
      trustNoOnlinePay: 'Sans paiement en ligne',
      trustDelivery: 'Livraison 58 wilayas',
      imageAlt:
        'Duo de stylets capacitifs Aluminium Argent brossé et Noir Mat posés sur pierre travertin',
      stageLeftBadge: 'Duo Argent & Noir Mat',
      stageRightBadge: '+ Kit Nettoyage Inclus',
    },
    video: {
      ariaSection: 'Présentation vidéo interactive au scroll',
      ariaCanvas: 'Animation produit du Pack Touch & Clean pilotée au défilement',
      badgePreview: 'Aperçu vidéo',
      badgeScroll: 'Scrollez pour animer',
      play: 'Lire',
      pause: 'Pause',
      eyebrow: 'Expérience interactive',
      title: 'Le PACK TOUCH & CLEAN en mouvement.',
      steps: [
        {
          label: '01 — Découverte',
          title: 'Design aluminium équilibré',
          text: 'Prise en main immédiate et corps anodisé léger de 105 mm.',
        },
        {
          label: '02 — Précision',
          title: 'Glisse fluide sur tout écran',
          text: 'Embout conducteur souple, sans batterie ni Bluetooth.',
        },
        {
          label: '03 — Duo complet',
          title: 'Argent brossé & Noir Mat',
          text: 'Deux finitions complémentaires livrées avec le kit de nettoyage.',
        },
      ],
    },
    stories: [
      {
        step: '01 — Le Duo de Stylets',
        title: 'Un sur votre bureau. Un toujours avec vous.',
        description:
          'Le pack réunit deux stylets capacitifs aux finitions distinctes — Aluminium Argent brossé et Noir Mat. Dotés d’un clip de poche intégré et d’un embout conducteur anti-rayures, ils fonctionnent instantanément sur iPad, iPhone, Android et tout écran tactile sans recharge.',
        imageAlt:
          'Duo de stylets capacitifs Aluminium Argent et Noir Mat posés côte à côte sur pierre travertin',
      },
      {
        step: '02 — Routine d’Entretien',
        title: 'Un écran propre change tout au toucher.',
        description:
          'Avant d’écrire ou de naviguer, un geste simple suffit : une pulvérisation du liquide nettoyant suivie d’un passage de la chamoisine retire les traces de doigts et la poussière pour préserver la clarté de votre écran.',
        imageAlt:
          "Flacon de liquide nettoyant et chamoisine douce posés près d'un smartphone sur pierre claire",
      },
      {
        step: '03 — Usage Quotidien',
        title: 'Navigation fluide, prise de notes et confort.',
        description:
          'Que ce soit pour parcourir vos documents, annoter sur tablette ou naviguer avec plus de confort sur smartphone, l’embout souple glisse naturellement tout en limitant les traces sur l’écran.',
        imageAlt:
          'Main utilisant le stylet aluminium argent sur tablette avec le stylet noir mat posé à côté',
      },
    ],
    offer: {
      eyebrow: 'L’ensemble complet',
      title: 'PACK TOUCH & CLEAN',
      description:
        'Tout ce qu’il faut pour utiliser et entretenir vos écrans au quotidien, réuni dans un pack cohérent à prix unique.',
      items: [
        '2 stylets capacitifs universels (1 Argent brossé + 1 Noir Mat)',
        '1 flacon de liquide nettoyant pour écrans',
        '1 chamoisine douce de nettoyage',
        '1 packaging regroupant l’ensemble des accessoires',
      ],
      priceLabel: 'Prix du pack',
      deliveryNote:
        'Frais de livraison payés par le client selon la wilaya. Paiement en espèces à la réception.',
      cta: 'Commander maintenant',
    },
    order: {
      eyebrow: 'Commande directe • Sans compte',
      title: 'Finaliser votre commande',
      subtitle:
        'Remplissez vos coordonnées ci-dessous. Vous payez uniquement à la livraison.',
      fields: {
        fullNameLabel: 'Nom et prénom *',
        fullNamePlaceholder: 'Ex : Amine Benali',
        phoneLabel: 'Téléphone (Algérie) *',
        phonePlaceholder: '0550 00 00 00',
        deliveryModeLabel: 'Mode de livraison (Noest) *',
        deliveryHome: 'À domicile',
        deliveryHomeDesc: 'Livré chez vous',
        deliveryDesk: 'Stop Desk (Bureau)',
        deliveryDeskDesc: 'Retrait en agence',
        wilayaLabel: 'Wilaya (58 wilayas) *',
        communeLabel: 'Commune *',
        communePlaceholder: 'Ex : Hydra, El Mouradia...',
        addressLabel: 'Adresse de livraison',
        addressOptionalLabel: 'Optionnel en Stop Desk',
        addressPlaceholder: 'Rue, cité, bâtiment ou point de repère',
        quantityLabel: 'Quantité de packs',
        perPack: '/ pack',
        decreaseQty: 'Diminuer la quantité',
        increaseQty: 'Augmenter la quantité',
      },
      errors: {
        fullName: 'Veuillez indiquer votre nom et prénom.',
        phone:
          'Numéro algérien invalide (ex : 0550 12 34 56, commençant par 05, 06 ou 07).',
        wilayaCode: 'Veuillez sélectionner votre wilaya.',
        commune: 'Veuillez indiquer votre commune.',
        address: 'Veuillez préciser votre adresse de livraison.',
        storageInvalid: 'Format de stockage invalide.',
        storageVerify: 'La sauvegarde locale n’a pas pu être vérifiée.',
        genericSubmit:
          'Impossible d’enregistrer la commande pour le moment.',
      },
      summary: {
        deliveryPrefix: 'Livraison',
        estimatedNote:
          '* Tarif de livraison estimatif, confirmé lors de l’appel ou sur WhatsApp.',
        totalLabel: 'Total à payer à la livraison',
        submitIdle: 'Commander et payer à la livraison',
        submitLoading: 'Enregistrement en cours...',
        whatsappOrderCta: 'Ou commander directement via WhatsApp',
      },
      confirmed: {
        eyebrow: 'Commande enregistrée',
        greetingPrefix: 'Merci,',
        messagePart1: 'Votre commande',
        messagePart2:
          'a bien été enregistrée. Nous vous contacterons par téléphone ou WhatsApp au',
        messagePart3: 'pour confirmer l’expédition.',
        productLabel: 'Produit',
        destinationLabel: 'Destination',
        deliveryModeLabel: 'Mode de livraison',
        communeLabel: 'Commune',
        totalLabel: 'Total estimé à la livraison',
        whatsappConfirmCta: 'Confirmer ma commande sur WhatsApp',
        newOrderCta: 'Passer une autre commande',
      },
    },
    faq: {
      eyebrow: 'Questions fréquentes',
      title: 'L’essentiel à savoir.',
      items: [
        {
          q: 'Comment fonctionne le paiement à la livraison ?',
          a: 'Vous ne payez rien en ligne. Une fois votre commande enregistrée, notre équipe vous contacte par téléphone pour confirmer votre adresse et les frais de livraison exacts. Vous réglez le montant total en espèces directement au livreur lors de la réception du pack.',
        },
        {
          q: 'Quels sont les délais et frais de livraison vers les 58 wilayas ?',
          a: 'La livraison est assurée vers les 58 wilayas d’Algérie. Les frais de livraison sont à la charge du client et varient selon la destination (estimés entre 500 DA et 1 200 DA). Les délais habituels sont de 24 à 72 heures selon la wilaya.',
        },
        {
          q: 'Quel est le contenu exact du PACK TOUCH & CLEAN ?',
          a: 'Chaque pack au prix de 1 990 DA comprend : 2 stylets capacitifs universels (un modèle Aluminium Argent brossé et un modèle Noir Mat), 1 flacon de liquide nettoyant pour écrans, 1 chamoisine de nettoyage et le packaging regroupant l’ensemble.',
        },
        {
          q: 'Les stylets sont-ils compatibles avec mon smartphone ou ma tablette ?',
          a: 'Oui. Il s’agit de stylets capacitifs universels dotés d’un embout souple conducteur. Ils fonctionnent immédiatement par simple contact sur les écrans tactiles capacitifs (smartphones et tablettes), sans Bluetooth, sans application et sans batterie à recharger.',
        },
      ],
    },
    footer: {
      tagline:
        'Livraison disponible sur les 58 wilayas d’Algérie • Paiement à la livraison.',
      whatsapp: 'WhatsApp',
      reducedMotionOn: 'Animations réduites : Activé',
      reducedMotionOff: 'Réduire les animations',
    },
    mobileBar: {
      label: 'Pack complet',
      cta: 'Commander',
    },
  },

  ar: {
    meta: {
      title: 'TOUCH & CLEAN — باقة قلمين لمسيين + طقم تنظيف الشاشات',
      currency: 'دج',
      productName: 'باقة TOUCH & CLEAN',
    },
    nav: {
      details: 'التفاصيل',
      pack: 'الباقة',
      faq: 'الأسئلة الشائعة',
      orderCta: 'اطلب الآن',
      switchLangLabel: 'التبديل إلى اللغة الفرنسية',
      switchLangText: 'FR',
    },
    hero: {
      badge: 'باقة Touch & Clean',
      titleLine1: 'دقة في اللمس.',
      titleLine2: 'شاشة نقية دائماً.',
      description:
        'قلمان لمسيان شاملان (فضي ألمنيوم مصقول وأسود مطفي) مرفقان بطقم تنظيف متكامل للحفاظ على نظافة ووضوح شاشاتك يومياً.',
      codNote: 'الدفع عند الاستلام • 58 ولاية',
      ctaPrimary: 'اطلب الآن',
      ctaSecondary: 'اكتشف الباقة',
      trustNoOnlinePay: 'بدون دفع إلكتروني',
      trustDelivery: 'توصيل لـ 58 ولاية',
      imageAlt:
        'ثنائي أقلام لمسية من الألمنيوم الفضي المصقول والأسود المطفي على حجر الترافرتين',
      stageLeftBadge: 'ثنائي فضي وأسود مطفي',
      stageRightBadge: '+ طقم التنظيف مشمول',
    },
    video: {
      ariaSection: 'عرض فيديو تفاعلي مع التمرير',
      ariaCanvas: 'عرض حركي لباقة Touch & Clean يتحكم به التمرير',
      badgePreview: 'معاينة الفيديو',
      badgeScroll: 'مرر للتحريك',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      eyebrow: 'تجربة تفاعلية',
      title: 'باقة TOUCH & CLEAN في حركة.',
      steps: [
        {
          label: '01 — الاكتشاف',
          title: 'تصميم ألمنيوم متوازن',
          text: 'مسكة مريحة فورية وهيكل مؤكسد خفيف بطول 105 ملم.',
        },
        {
          label: '02 — الدقة',
          title: 'انسيابية تامة على كل شاشة',
          text: 'رأس موصل مرن يعمل مباشرة بدون بطارية أو بلوتوث.',
        },
        {
          label: '03 — ثنائي متكامل',
          title: 'فضي مصقول وأسود مطفي',
          text: 'تشطيبان أنيقان متكاملان مع طقم تنظيف الشاشات.',
        },
      ],
    },
    stories: [
      {
        step: '01 — ثنائي الأقلام',
        title: 'قلم على مكتبك. وقلم معك أينما ذهبت.',
        description:
          'تجمع الباقة بين قلمين لمسيين بتشطيبين مميزين — ألمنيوم فضي مصقول وأسود مطفي. مزودان بمشبك جيب مدمج ورأس موصل مضاد للخدش، ويعملان فوراً على أجهزة iPad و iPhone و Android وجميع الشاشات اللمسية بدون شحن.',
        imageAlt:
          'ثنائي أقلام لمسية ألمنيوم فضي وأسود مطفي موضوعان جنباً إلى جنب على حجر الترافرتين',
      },
      {
        step: '02 — روتين العناية',
        title: 'شاشة نظيفة تغيّر إحساسك باللمس.',
        description:
          'قبل الكتابة أو التصفح، تكفي حركة بسيطة: رشة من سائل التنظيف تتبعها مسحة بقطعة القماش الناعمة لإزالة بصمات الأصابع والغبار والحفاظ على صفاء شاشتك.',
        imageAlt:
          'قارورة سائل تنظيف وقطعة قماش ناعمة بجانب هاتف ذكي على حجر فاتح',
      },
      {
        step: '03 — الاستخدام اليومي',
        title: 'تصفح سلس، تدوين ملاحظات وراحة أكبر.',
        description:
          'سواء لمراجعة مستنداتك أو الكتابة على الجهاز اللوحي أو التصفح براحة على الهاتف الذكي، ينزلق الرأس المرن بشكل طبيعي مع تقليل آثار الأصابع على الشاشة.',
        imageAlt:
          'يد تستخدم القلم الفضي على جهاز لوحي مع القلم الأسود المطفي بجانبه',
      },
    ],
    offer: {
      eyebrow: 'المجموعة الكاملة',
      title: 'باقة TOUCH & CLEAN',
      description:
        'كل ما تحتاجه لاستخدام شاشاتك والعناية بها يومياً في باقة متناسقة بسعر واحد.',
      items: [
        '2 أقلام لمسية شاملة (1 فضي مصقول + 1 أسود مطفي)',
        '1 قارورة سائل لتنظيف الشاشات',
        '1 قطعة قماش ناعمة للتنظيف',
        '1 علبة تغليف تجمع كافة الملحقات',
      ],
      priceLabel: 'سعر الباقة',
      deliveryNote:
        'رسوم التوصيل يدفعها الزبون حسب الولاية. الدفع نقداً عند الاستلام.',
      cta: 'اطلب الآن',
    },
    order: {
      eyebrow: 'طلب مباشر • بدون حساب',
      title: 'أكمل طلبك الآن',
      subtitle: 'املأ بياناتك أدناه. لن تدفع شيئاً إلا عند استلام طلبك.',
      fields: {
        fullNameLabel: 'الاسم واللقب *',
        fullNamePlaceholder: 'مثال: أمين بن علي',
        phoneLabel: 'رقم الهاتف (الجزائر) *',
        phonePlaceholder: '0550 00 00 00',
        deliveryModeLabel: 'طريقة التوصيل (Noest) *',
        deliveryHome: 'توصيل للمنزل',
        deliveryHomeDesc: 'إلى عنوانك',
        deliveryDesk: 'توصيل للمكتب (Stop Desk)',
        deliveryDeskDesc: 'استلام من الوكالة',
        wilayaLabel: 'الولاية (58 ولاية) *',
        communeLabel: 'البلدية *',
        communePlaceholder: 'مثال: حيدرة، المرادية...',
        addressLabel: 'عنوان التوصيل',
        addressOptionalLabel: 'اختياري في المكتب',
        addressPlaceholder: 'الشارع، الحي، العمارة أو معلم قريب',
        quantityLabel: 'عدد الباقات',
        perPack: '/ باقة',
        decreaseQty: 'إنقاص الكمية',
        increaseQty: 'زيادة الكمية',
      },
      errors: {
        fullName: 'يرجى إدخال الاسم واللقب.',
        phone:
          'رقم جزائري غير صالح (مثال: 0550 12 34 56، يبدأ بـ 05 أو 06 أو 07).',
        wilayaCode: 'يرجى اختيار الولاية.',
        commune: 'يرجى إدخال البلدية.',
        address: 'يرجى تحديد عنوان التوصيل.',
        storageInvalid: 'تنسيق التخزين غير صالح.',
        storageVerify: 'تعذر التحقق من حفظ الطلب محلياً.',
        genericSubmit: 'تعذر تسجيل الطلب حالياً. يرجى المحاولة لاحقاً.',
      },
      summary: {
        deliveryPrefix: 'التوصيل',
        estimatedNote:
          '* سعر التوصيل تقديري، يتم تأكيده عبر الهاتف أو واتساب.',
        totalLabel: 'المجموع للدفع عند الاستلام',
        submitIdle: 'تأكيد الطلب والدفع عند الاستلام',
        submitLoading: 'جاري تسجيل الطلب...',
        whatsappOrderCta: 'أو اطلب مباشرة عبر واتساب',
      },
      confirmed: {
        eyebrow: 'تم تسجيل الطلب',
        greetingPrefix: 'شكراً لك،',
        messagePart1: 'تم تسجيل طلبك رقم',
        messagePart2: 'بنجاح. سنتواصل معك عبر الهاتف أو واتساب على الرقم',
        messagePart3: 'لتأكيد الشحن.',
        productLabel: 'المنتج',
        destinationLabel: 'الوجهة',
        deliveryModeLabel: 'طريقة التوصيل',
        communeLabel: 'البلدية',
        totalLabel: 'المجموع التقديري عند الاستلام',
        whatsappConfirmCta: 'تأكيد طلبي عبر واتساب',
        newOrderCta: 'إجراء طلب آخر',
      },
    },
    faq: {
      eyebrow: 'الأسئلة الشائعة',
      title: 'كل ما تحتاج معرفته.',
      items: [
        {
          q: 'كيف يعمل الدفع عند الاستلام؟',
          a: 'لا تدفع أي مبلغ عبر الإنترنت. بعد تسجيل طلبك، يتصل بك فريقنا هاتفياً لتأكيد العنوان وسعر التوصيل الدقيق. تدفع المبلغ الإجمالي نقداً مباشرة لموزع التوصيل عند استلام الباقة.',
        },
        {
          q: 'ما هي مدة وتكلفة التوصيل إلى 58 ولاية؟',
          a: 'التوصيل متوفر لجميع ولايات الجزائر الـ 58. رسوم التوصيل على عاتق الزبون وتختلف حسب الولاية (تتراوح تقديرياً بين 500 دج و \u20661 200\u2069 دج). مدة التوصيل المعتادة من 24 إلى 72 ساعة حسب الولاية.',
        },
        {
          q: 'ما هو المحتوى الدقيق لباقة TOUCH & CLEAN؟',
          a: 'كل باقة بسعر \u20661 990\u2069 دج تتضمن: قلمين لمسيين شاملين (موديل ألمنيوم فضي مصقول وموديل أسود مطفي)، قارورة سائل لتنظيف الشاشات، قطعة قماش ناعمة للتنظيف، وعلبة تغليف تجمع كافة الملحقات.',
        },
        {
          q: 'هل الأقلام متوافقة مع هاتفي أو جهازي اللوحي؟',
          a: 'نعم. هي أقلام لمسية شاملة مزودة برأس موصل مرن. تعمل فوراً بمجرد لمس الشاشات اللمسية (الهواتف الذكية والأجهزة اللوحية)، بدون بلوتوث وبدون تطبيقات وبدون بطارية تحتاج للشحن.',
        },
      ],
    },
    footer: {
      tagline: 'التوصيل متوفر لـ 58 ولاية في الجزائر • الدفع عند الاستلام.',
      whatsapp: 'واتساب',
      reducedMotionOn: 'تقليل الحركة: مفعّل',
      reducedMotionOff: 'تقليل الحركة',
    },
    mobileBar: {
      label: 'الباقة الكاملة',
      cta: 'اطلب الآن',
    },
  },
};
